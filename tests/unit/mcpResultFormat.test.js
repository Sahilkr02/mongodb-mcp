import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import {
  registerTools,
  getDeterministicToolsList
} from "../../src/tools/index.js";
import {
  registerResources,
  getDeterministicResourcesList
} from "../../src/resources/index.js";
import {
  registerPrompts,
  getDeterministicPromptsList
} from "../../src/prompts/index.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

describe("2026-07-28 Result Format & Deterministic Lists", () => {
  let mongod;
  let service;
  let server;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    service = new MemoryService();
    server = new McpServer({ name: "test", version: "1.0.0" });
    registerTools(server, service);
    registerResources(server, service);
    registerPrompts(server, service);
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should return tools sorted deterministically by name with resultType, ttlMs, and cacheScope", async () => {
    const result = await getDeterministicToolsList(server);
    expect(result.resultType).toBe("complete");
    expect(result.ttlMs).toBe(300000);
    expect(result.cacheScope).toBe("project");

    const names = result.tools.map((t) => t.name);
    const sorted = [...names].sort();
    expect(names).toEqual(sorted);
    expect(names.length).toBeGreaterThan(0);
  });

  it("should return resources list with resultType, ttlMs, and cacheScope", async () => {
    const result = await getDeterministicResourcesList(server);
    expect(result.resultType).toBe("complete");
    expect(result.ttlMs).toBe(300000);
    expect(result.cacheScope).toBe("project");
    expect(Array.isArray(result.resources)).toBe(true);
  });

  it("should return prompts list with resultType, ttlMs, and cacheScope", async () => {
    const result = await getDeterministicPromptsList(server);
    expect(result.resultType).toBe("complete");
    expect(result.ttlMs).toBe(300000);
    expect(result.cacheScope).toBe("project");
    expect(Array.isArray(result.prompts)).toBe(true);
  });
});
