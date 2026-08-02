import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import {
  connectDatabase,
  closeDatabase,
  createIndexes
} from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { NotFoundError } from "../../src/utils/errors.js";

describe("MemoryService", () => {
  let mongod;
  let service;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    await createIndexes();
    service = new MemoryService();
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should validate and store a memory (createMemory)", async () => {
    const memory = await service.createMemory({
      projectId: "proj-svc",
      type: "requirement",
      title: "Password Strength",
      content: "Must be 12+ chars",
      tags: ["auth", "security"]
    });

    expect(memory._id).toBeDefined();
    expect(memory.title).toBe("Password Strength");
    expect(memory.projectId).toBe("proj-svc");
  });

  it("should retrieve a memory by ID (getMemory)", async () => {
    const created = await service.createMemory({
      projectId: "proj-svc",
      type: "note",
      title: "Get Test",
      content: "Content for get test",
      tags: ["test"]
    });

    const fetched = await service.getMemory(created._id.toString());
    expect(fetched.title).toBe("Get Test");
  });

  it("should throw NotFoundError for non-existent or invalid memory ID (getMemory)", async () => {
    await expect(service.getMemory("507f1f77bcf86cd799439011")).rejects.toThrow(
      NotFoundError
    );
    await expect(service.getMemory("invalid-id")).rejects.toThrow(
      NotFoundError
    );
  });

  it("should update an existing memory (updateMemory)", async () => {
    const created = await service.createMemory({
      projectId: "proj-svc",
      type: "decision",
      title: "Old Title",
      content: "Old Content"
    });

    const updated = await service.updateMemory({
      id: created._id.toString(),
      title: "New Title",
      content: "Updated Content"
    });

    expect(updated.title).toBe("New Title");
    expect(updated.content).toBe("Updated Content");
  });

  it("should throw NotFoundError when updating non-existent memory (updateMemory)", async () => {
    await expect(
      service.updateMemory({
        id: "507f1f77bcf86cd799439011",
        title: "Does Not Exist"
      })
    ).rejects.toThrow(NotFoundError);
  });

  it("should delete a memory (deleteMemory)", async () => {
    const created = await service.createMemory({
      projectId: "proj-svc",
      type: "bug",
      title: "Bug to delete",
      content: "Will be deleted"
    });

    const res = await service.deleteMemory(created._id.toString());
    expect(res).toEqual({ success: true, id: created._id.toString() });

    await expect(service.getMemory(created._id.toString())).rejects.toThrow(
      NotFoundError
    );
  });

  it("should throw NotFoundError when deleting non-existent memory (deleteMemory)", async () => {
    await expect(
      service.deleteMemory("507f1f77bcf86cd799439011")
    ).rejects.toThrow(NotFoundError);
  });

  it("should list memories with pagination and filters (listMemories)", async () => {
    const result = await service.listMemories({
      projectId: "proj-svc",
      limit: 10,
      skip: 0
    });
    expect(result.items).toBeDefined();
    expect(Array.isArray(result.items)).toBe(true);
    expect(result.total).toBeGreaterThan(0);
  });

  it("should search memories (searchMemories)", async () => {
    await service.createMemory({
      projectId: "proj-search",
      type: "architecture",
      title: "Microservices Blueprint",
      content: "Using Kafka event bus for microservices communication",
      tags: ["kafka", "events"]
    });

    // Empty query should return recent memories
    const recent = await service.searchMemories("", {
      projectId: "proj-search",
      limit: 5
    });
    expect(recent.length).toBeGreaterThan(0);

    // Full text search query
    const results = await service.searchMemories("Kafka", {
      projectId: "proj-search",
      limit: 5
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toBe("Microservices Blueprint");
  });

  it("should aggregate project context summary (getProjectContext)", async () => {
    const context = await service.getProjectContext("proj-svc");
    expect(context.projectId).toBe("proj-svc");
    expect(context.summary.totalMemories).toBeGreaterThan(0);
    expect(context.summary.typeBreakdown).toBeDefined();
    expect(Array.isArray(context.recentMemories)).toBe(true);
  });

  it("should summarize project as markdown (summarizeProject)", async () => {
    const summary = await service.summarizeProject("proj-svc", [
      "requirement",
      "decision"
    ]);
    expect(summary.projectId).toBe("proj-svc");
    expect(summary.summaryText).toContain(
      "# Project Knowledge Summary: proj-svc"
    );
    expect(summary.summaryText).toContain("Password Strength");
  });
});
