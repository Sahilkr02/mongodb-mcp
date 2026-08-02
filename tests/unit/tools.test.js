import { describe, it, expect, beforeEach, beforeAll, afterAll } from "vitest";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { registerTools } from "../../src/tools/index.js";

describe("MCP Tools Registry", () => {
  let mongod;
  let service;
  let mcpServer;

  const expectedTools = [
    "create_memory",
    "get_memory",
    "update_memory",
    "delete_memory",
    "list_memories",
    "search_memory",
    "search_by_tag",
    "search_by_type",
    "recent_memories",
    "vector_search_memory",
    "get_project_context",
    "summarize_project",
    "add_note",
    "add_bug",
    "add_decision"
  ];

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    service = new MemoryService();
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  beforeEach(() => {
    mcpServer = new McpServer({ name: "test-server", version: "1.0.0" });
  });

  it("should register all 15 tools on McpServer instance without error", () => {
    expect(() => registerTools(mcpServer, service)).not.toThrow();
  });

  it("should have all 15 expected tools registered in McpServer", () => {
    registerTools(mcpServer, service);
    const registeredToolNames = Object.keys(mcpServer._registeredTools || {});
    for (const toolName of expectedTools) {
      expect(registeredToolNames).toContain(toolName);
    }
    expect(expectedTools.length).toBe(15);
  });
});
