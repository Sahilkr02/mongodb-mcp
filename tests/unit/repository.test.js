import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import {
  connectDatabase,
  closeDatabase,
  createIndexes,
  getDatabase
} from "../../src/database/index.js";
import { MemoryRepository } from "../../src/repositories/memoryRepository.js";

describe("MemoryRepository", () => {
  let mongod;
  let repo;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    await createIndexes();
    repo = new MemoryRepository();
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  beforeEach(async () => {
    const db = getDatabase();
    await db.collection("memories").deleteMany({});
  });

  it("should create and retrieve a memory item with default version and timestamps", async () => {
    const created = await repo.create({
      projectId: "proj-1",
      type: "decision",
      title: "Use Redis",
      content: "Use Redis for session caching",
      tags: ["cache", "redis"],
      metadata: { priority: "high" }
    });

    expect(created._id).toBeDefined();
    expect(created.version).toBe(1);
    expect(created.isDeleted).toBe(false);
    expect(created.createdAt).toBeDefined();
    expect(created.updatedAt).toBeDefined();
    expect(created.projectId).toBe("proj-1");
    expect(created.type).toBe("decision");
    expect(created.title).toBe("Use Redis");
    expect(created.content).toBe("Use Redis for session caching");
    expect(created.tags).toEqual(["cache", "redis"]);
    expect(created.metadata).toEqual({ priority: "high" });

    const fetched = await repo.findById(created._id.toString());
    expect(fetched).not.toBeNull();
    expect(fetched.title).toBe("Use Redis");
    expect(fetched.version).toBe(1);
  });

  it("should return null for invalid or non-existent IDs", async () => {
    const invalidRes = await repo.findById("invalid-id");
    expect(invalidRes).toBeNull();

    const nonExistentRes = await repo.findById("507f1f77bcf86cd799439011");
    expect(nonExistentRes).toBeNull();
  });

  it("should update a memory item and increment version", async () => {
    const created = await repo.create({
      projectId: "proj-1",
      type: "decision",
      title: "Original Title",
      content: "Original Content",
      tags: ["tag1"],
      metadata: {}
    });

    const updated = await repo.update(created._id.toString(), {
      title: "Updated Title",
      content: "Updated Content",
      tags: ["tag1", "tag2"]
    });

    expect(updated).not.toBeNull();
    expect(updated.title).toBe("Updated Title");
    expect(updated.content).toBe("Updated Content");
    expect(updated.tags).toEqual(["tag1", "tag2"]);
    expect(updated.version).toBe(2);
    expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(
      new Date(created.updatedAt).getTime()
    );

    const fetched = await repo.findById(created._id.toString());
    expect(fetched.title).toBe("Updated Title");
    expect(fetched.version).toBe(2);
  });

  it("should return null when updating invalid or non-existent ID", async () => {
    const invalidRes = await repo.update("invalid-id", { title: "New Title" });
    expect(invalidRes).toBeNull();

    const nonExistentRes = await repo.update("507f1f77bcf86cd799439011", {
      title: "New Title"
    });
    expect(nonExistentRes).toBeNull();
  });

  it("should soft delete a memory item by default", async () => {
    const created = await repo.create({
      projectId: "proj-1",
      type: "note",
      title: "Temp note",
      content: "To be deleted",
      tags: [],
      metadata: {}
    });

    const deleteResult = await repo.delete(created._id.toString());
    expect(deleteResult).toBe(true);

    const fetched = await repo.findById(created._id.toString());
    expect(fetched).toBeNull();

    // Verify it still exists in the collection with isDeleted: true
    const db = getDatabase();
    const rawDoc = await db
      .collection("memories")
      .findOne({ _id: created._id });
    expect(rawDoc).not.toBeNull();
    expect(rawDoc.isDeleted).toBe(true);
  });

  it("should permanently delete a memory item if permanent flag is true", async () => {
    const created = await repo.create({
      projectId: "proj-1",
      type: "note",
      title: "Temp note permanent",
      content: "To be hard deleted",
      tags: [],
      metadata: {}
    });

    const deleteResult = await repo.delete(created._id.toString(), true);
    expect(deleteResult).toBe(true);

    const db = getDatabase();
    const rawDoc = await db
      .collection("memories")
      .findOne({ _id: created._id });
    expect(rawDoc).toBeNull();
  });

  it("should return false when deleting invalid or non-existent ID", async () => {
    const invalidRes = await repo.delete("invalid-id");
    expect(invalidRes).toBe(false);

    const nonExistentRes = await repo.delete("507f1f77bcf86cd799439011");
    expect(nonExistentRes).toBe(false);
  });

  it("should list active memories with pagination and filters", async () => {
    await repo.create({
      projectId: "proj-1",
      type: "decision",
      title: "Doc 1",
      content: "C1",
      tags: []
    });
    await repo.create({
      projectId: "proj-1",
      type: "bug",
      title: "Doc 2",
      content: "C2",
      tags: []
    });
    await repo.create({
      projectId: "proj-2",
      type: "decision",
      title: "Doc 3",
      content: "C3",
      tags: []
    });
    const deleted = await repo.create({
      projectId: "proj-1",
      type: "decision",
      title: "Doc 4",
      content: "C4",
      tags: []
    });
    await repo.delete(deleted._id.toString());

    // List all in proj-1
    const resProj1 = await repo.list({ projectId: "proj-1" });
    expect(resProj1.total).toBe(2);
    expect(resProj1.items).toHaveLength(2);
    expect(resProj1.items.map((i) => i.title)).toEqual(["Doc 2", "Doc 1"]);

    // List by type decision in proj-1
    const resDecision = await repo.list({
      projectId: "proj-1",
      type: "decision"
    });
    expect(resDecision.total).toBe(1);
    expect(resDecision.items[0].title).toBe("Doc 1");

    // Pagination
    const resPage = await repo.list({ projectId: "proj-1", limit: 1, skip: 0 });
    expect(resPage.items).toHaveLength(1);
    expect(resPage.total).toBe(2);
    expect(resPage.limit).toBe(1);
    expect(resPage.skip).toBe(0);
  });

  it("should perform full-text search across title, content, and tags", async () => {
    await repo.create({
      projectId: "proj-1",
      type: "architecture",
      title: "Microservices design",
      content: "Using Docker containers for microservices",
      tags: ["architecture", "docker"]
    });
    await repo.create({
      projectId: "proj-1",
      type: "note",
      title: "Monolith deployment",
      content: "Deploying standard monolith app",
      tags: ["deployment"]
    });

    const searchRes = await repo.searchFullText("microservices", {
      projectId: "proj-1"
    });
    expect(searchRes).toHaveLength(1);
    expect(searchRes[0].title).toBe("Microservices design");
  });

  it("should find memories by tags", async () => {
    await repo.create({
      projectId: "proj-1",
      type: "decision",
      title: "JWT Authentication",
      content: "Use JWT tokens",
      tags: ["auth", "security"]
    });
    await repo.create({
      projectId: "proj-1",
      type: "decision",
      title: "Database Indexing",
      content: "Add compound indexes",
      tags: ["database", "performance"]
    });

    const tagRes = await repo.findByTags(["auth"], { projectId: "proj-1" });
    expect(tagRes).toHaveLength(1);
    expect(tagRes[0].title).toBe("JWT Authentication");
  });

  it("should find recent memories sorted by createdAt descending", async () => {
    const item1 = await repo.create({
      projectId: "proj-1",
      type: "note",
      title: "First Note",
      content: "Content 1",
      tags: []
    });
    // Ensure timestamp difference
    await new Promise((resolve) => setTimeout(resolve, 10));
    const item2 = await repo.create({
      projectId: "proj-1",
      type: "note",
      title: "Second Note",
      content: "Content 2",
      tags: []
    });

    const recent = await repo.findRecent("proj-1", 10);
    expect(recent).toHaveLength(2);
    expect(recent[0]._id.toString()).toBe(item2._id.toString());
    expect(recent[1]._id.toString()).toBe(item1._id.toString());
  });
});
