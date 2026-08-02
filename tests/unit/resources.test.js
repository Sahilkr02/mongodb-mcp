import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { registerResources } from "../../src/resources/index.js";

describe("MCP Dynamic Resources Registry", () => {
  let mongod;
  let service;
  let mcpServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    service = new MemoryService();
    mcpServer = new McpServer({ name: "test-server", version: "1.0.0" });
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should register dynamic resource templates cleanly on McpServer instance", () => {
    expect(() => registerResources(mcpServer, service)).not.toThrow();
  });

  it("should read resource dynamic handlers correctly", async () => {
    await service.createMemory({
      projectId: "res-proj",
      type: "decision",
      title: "Use Vitest",
      content: "Vitest is fast",
      tags: ["testing"]
    });

    await service.createMemory({
      projectId: "res-proj",
      type: "bug",
      title: "Memory leak",
      content: "Unclosed db connections",
      tags: ["bug"]
    });

    await service.createMemory({
      projectId: "res-proj",
      type: "requirement",
      title: "Security",
      content: "OAuth2 compliance",
      tags: ["security"]
    });

    await service.createMemory({
      projectId: "res-proj",
      type: "architecture",
      title: "Clean Arch",
      content: "Layered design",
      tags: ["arch"]
    });

    await service.createMemory({
      projectId: "res-proj",
      type: "note",
      title: "Meeting note",
      content: "Discussed roadmap",
      tags: ["notes"]
    });

    const mockServer = {
      resources: {},
      resource(name, template, handler) {
        this.resources[name] = { template, handler };
      }
    };

    registerResources(mockServer, service);

    expect(mockServer.resources["project-context"]).toBeDefined();
    expect(mockServer.resources["project-decisions"]).toBeDefined();
    expect(mockServer.resources["project-bugs"]).toBeDefined();
    expect(mockServer.resources["project-requirements"]).toBeDefined();
    expect(mockServer.resources["project-architecture"]).toBeDefined();
    expect(mockServer.resources["project-notes"]).toBeDefined();

    // Execute handlers
    const projectRes = await mockServer.resources["project-context"].handler(
      { href: "memory://project/res-proj" },
      { projectId: "res-proj" }
    );
    expect(projectRes.contents[0].mimeType).toBe("application/json");
    const projectData = JSON.parse(projectRes.contents[0].text);
    expect(projectData.projectId).toBe("res-proj");
    expect(projectData.summary.totalMemories).toBe(5);

    const decisionsRes = await mockServer.resources[
      "project-decisions"
    ].handler(
      { href: "memory://decision/res-proj" },
      { projectId: "res-proj" }
    );
    const decisionsData = JSON.parse(decisionsRes.contents[0].text);
    expect(decisionsData.items.length).toBe(1);
    expect(decisionsData.items[0].title).toBe("Use Vitest");

    const bugsRes = await mockServer.resources["project-bugs"].handler(
      { href: "memory://bugs/res-proj" },
      { projectId: "res-proj" }
    );
    const bugsData = JSON.parse(bugsRes.contents[0].text);
    expect(bugsData.items.length).toBe(1);
    expect(bugsData.items[0].title).toBe("Memory leak");

    const reqsRes = await mockServer.resources["project-requirements"].handler(
      { href: "memory://requirements/res-proj" },
      { projectId: "res-proj" }
    );
    const reqsData = JSON.parse(reqsRes.contents[0].text);
    expect(reqsData.items.length).toBe(1);

    const archRes = await mockServer.resources["project-architecture"].handler(
      { href: "memory://architecture/res-proj" },
      { projectId: "res-proj" }
    );
    const archData = JSON.parse(archRes.contents[0].text);
    expect(archData.items.length).toBe(1);

    const notesRes = await mockServer.resources["project-notes"].handler(
      { href: "memory://notes/res-proj" },
      { projectId: "res-proj" }
    );
    const notesData = JSON.parse(notesRes.contents[0].text);
    expect(notesData.items.length).toBe(1);
  });
});
