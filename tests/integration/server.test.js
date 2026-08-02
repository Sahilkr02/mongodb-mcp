/* global fetch */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createServer, startServer } from "../../src/server.js";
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

  it("should start server in HTTP transport mode when TRANSPORT=http", async () => {
    const { httpServer, app } = await startServer({
      MONGODB_URI: mongod.getUri(),
      LOG_LEVEL: "error",
      TRANSPORT: "http",
      PORT: 0,
      ENABLE_AUTH: false
    });
    expect(app).toBeDefined();
    expect(httpServer).toBeDefined();

    const address = httpServer.address();
    const res = await fetch(`http://localhost:${address.port}/health`);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.status).toBe("ok");

    await new Promise((resolve) => httpServer.close(resolve));
  });

  it("should start server in Stdio transport mode when TRANSPORT=stdio", async () => {
    const { server: stdioServer, transport } = await startServer({
      MONGODB_URI: mongod.getUri(),
      LOG_LEVEL: "error",
      TRANSPORT: "stdio"
    });
    expect(stdioServer).toBeDefined();
    expect(transport).toBeDefined();
    await stdioServer.close();
  });
});

