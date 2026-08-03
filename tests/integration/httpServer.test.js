/* global fetch, AbortController */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { createHttpServer } from "../../src/transports/httpServer.js";

describe("HTTP/SSE Transport Server Integration Test", () => {
  let mongod;
  let serverInstance;
  const apiKey = process.env.API_KEY || "test_api_key_secret_123";
  const jwtSecret =
    process.env.JWT_SECRET || "test_jwt_secret_32_characters_long";

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    const service = new MemoryService();
    const mcpServer = new McpServer({ name: "test-mcp", version: "1.0.0" });
    const app = createHttpServer({
      mcpServer,
      service,
      apiKey,
      jwtSecret,
      enableAuth: true
    });
    serverInstance = app.listen(0);
  });

  afterAll(async () => {
    if (serverInstance) {
      await new Promise((resolve) => serverInstance.close(resolve));
    }
    await closeDatabase();
    if (mongod) {
      await mongod.stop();
    }
  });

  it("should respond HTTP 200 on /health endpoint without auth", async () => {
    const address = serverInstance.address();
    const res = await fetch(`http://localhost:${address.port}/health`);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.status).toBe("ok");
    expect(json.service).toBe("mongodb-memory-mcp");
    expect(json.timestamp).toBeDefined();
  });

  it("should generate dynamic Postman collection on GET /postman.json", async () => {
    const address = serverInstance.address();
    const res = await fetch(`http://localhost:${address.port}/postman.json`);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(json.info.name).toBe("MongoDB Memory MCP Server API");
    expect(json.item.length).toBe(5);
  });

  it("should return 401 on /sse without authorization header", async () => {
    const address = serverInstance.address();
    const res = await fetch(`http://localhost:${address.port}/sse`);
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error).toBe("Unauthorized");
  });

  it("should connect to /sse with valid X-API-Key header", async () => {
    const address = serverInstance.address();
    const controller = new AbortController();
    const response = await fetch(`http://localhost:${address.port}/sse`, {
      headers: { "x-api-key": apiKey },
      signal: controller.signal
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/event-stream");
    controller.abort();
  });
});
