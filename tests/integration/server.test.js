import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createServer } from "../../src/server.js";
import { closeDatabase, getDatabase } from "../../src/database/index.js";

describe("Server Integration Test", () => {
  let mongod;
  let serverInstance;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    const result = await createServer({ MONGODB_URI: uri, LOG_LEVEL: "error" });
    serverInstance = result.server;
  });

  afterAll(async () => {
    if (serverInstance) {
      await serverInstance.close();
    }
    await closeDatabase();
    if (mongod) {
      await mongod.stop();
    }
  });

  it("should initialize McpServer instance correctly", () => {
    expect(serverInstance).toBeInstanceOf(McpServer);
  });

  it("should connect to MongoDB database and create indexes", async () => {
    const db = getDatabase();
    expect(db).toBeDefined();
    expect(db.databaseName).toBeDefined();

    const indexes = await db.collection("memories").indexes();
    const indexNames = indexes.map((idx) => idx.name);
    expect(indexNames).toContain("idx_project_type_recency");
    expect(indexNames).toContain("idx_project_tags");
    expect(indexNames).toContain("idx_text_search");
  });

  it("should register tools, resources, and prompts on server", () => {
    const registeredTools = Object.keys(serverInstance._registeredTools || {});
    expect(registeredTools.length).toBeGreaterThan(0);
    expect(registeredTools).toContain("create_memory");
    expect(registeredTools).toContain("get_memory");
    expect(registeredTools).toContain("list_memories");

    // Resources & Prompts registration check
    expect(
      serverInstance._registeredResources || serverInstance._resources
    ).toBeDefined();
    expect(
      serverInstance._registeredPrompts || serverInstance._prompts
    ).toBeDefined();
  });
});
