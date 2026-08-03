/* global fetch, TextDecoder */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createHttpServer } from "../../src/transports/httpServer.js";

describe("Streamable HTTP Headers & server/discover RPC", () => {
  let mongod;
  let serverInstance;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    const service = new MemoryService();
    const mcpServer = new McpServer({ name: "test-mcp", version: "1.0.0" });
    const app = createHttpServer({ mcpServer, service, enableAuth: false });
    serverInstance = app.listen(0);
  });

  afterAll(async () => {
    if (serverInstance) serverInstance.close();
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should reject POST request if Mcp-Method header does not match RPC body method", async () => {
    const address = serverInstance.address();
    const res = await fetch(
      `http://localhost:${address.port}/messages?sessionId=test`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Method": "tools/call",
          "Mcp-Name": "create_memory"
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/list",
          params: {}
        })
      }
    );
    const json = await res.json();
    expect(res.status).toBe(400);
    expect(json.error.code).toBe(-32020); // HeaderMismatch
  });

  it("should handle mandatory server/discover RPC", async () => {
    const address = serverInstance.address();
    const res = await fetch(
      `http://localhost:${address.port}/messages?sessionId=test`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Method": "server/discover",
          "Mcp-Name": "mongodb-memory-mcp"
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "server/discover",
          params: {}
        })
      }
    );
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.result.resultType).toBe("complete");
    expect(json.result.serverInfo.name).toBe("mongodb-memory-mcp");
  });

  it("should handle subscriptions/listen stream", async () => {
    const address = serverInstance.address();
    const res = await fetch(
      `http://localhost:${address.port}/messages?sessionId=test`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Method": "subscriptions/listen",
          "Mcp-Name": "mongodb-memory-mcp"
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "subscriptions/listen",
          params: {}
        })
      }
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/event-stream");
    const reader = res.body.getReader();
    const { value } = await reader.read();
    const text = new TextDecoder().decode(value);
    expect(text).toContain("subscriptions/ready");
    await reader.cancel();
  });
});
