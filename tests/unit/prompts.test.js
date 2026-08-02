import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { registerPrompts } from "../../src/prompts/index.js";

describe("MCP Prompts Registry", () => {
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

  it("should register prompt templates cleanly on McpServer instance", () => {
    expect(() => registerPrompts(mcpServer, service)).not.toThrow();
  });

  it("should execute prompt handlers correctly for all registered prompt templates", async () => {
    const projectId = "prompt-test-proj";

    await service.createMemory({
      projectId,
      type: "decision",
      title: "Use ESM",
      content: "ES Modules for Node.js",
      tags: ["architecture"]
    });

    await service.createMemory({
      projectId,
      type: "bug",
      title: "Null Pointer Exception",
      content: "Uncaught error in auth module",
      tags: ["auth", "bug"]
    });

    await service.createMemory({
      projectId,
      type: "requirement",
      title: "Data Encryption",
      content: "Encrypt all PII data at rest",
      tags: ["security"]
    });

    await service.createMemory({
      projectId,
      type: "architecture",
      title: "Clean Architecture",
      content: "Layered domain separation",
      tags: ["design"]
    });

    await service.createMemory({
      projectId,
      type: "documentation",
      title: "API Docs",
      content: "Swagger documentation available",
      tags: ["docs"]
    });

    const mockServer = {
      prompts: {},
      prompt(name, description, argsSchema, handler) {
        if (typeof description !== "string") {
          handler = argsSchema;
          argsSchema = description;
          description = undefined;
        }
        this.prompts[name] = { description, argsSchema, handler };
      }
    };

    registerPrompts(mockServer, service);

    expect(mockServer.prompts["architecture-review"]).toBeDefined();
    expect(mockServer.prompts["code-review"]).toBeDefined();
    expect(mockServer.prompts["documentation-generator"]).toBeDefined();
    expect(mockServer.prompts["sprint-summary"]).toBeDefined();
    expect(mockServer.prompts["bug-analysis"]).toBeDefined();
    expect(mockServer.prompts["requirement-summary"]).toBeDefined();

    // Test architecture-review
    const archRes = await mockServer.prompts["architecture-review"].handler({
      projectId
    });
    expect(archRes.messages).toHaveLength(1);
    expect(archRes.messages[0].role).toBe("user");
    expect(archRes.messages[0].content.text).toContain("architecture review");
    expect(archRes.messages[0].content.text).toContain("Use ESM");

    // Test code-review
    const codeRes = await mockServer.prompts["code-review"].handler({
      projectId
    });
    expect(codeRes.messages).toHaveLength(1);
    expect(codeRes.messages[0].role).toBe("user");
    expect(codeRes.messages[0].content.text).toContain("code review");
    expect(codeRes.messages[0].content.text).toContain(
      "Null Pointer Exception"
    );

    // Test documentation-generator
    const docRes = await mockServer.prompts["documentation-generator"].handler({
      projectId
    });
    expect(docRes.messages).toHaveLength(1);
    expect(docRes.messages[0].role).toBe("user");
    expect(docRes.messages[0].content.text).toContain("documentation");
    expect(docRes.messages[0].content.text).toContain("API Docs");

    // Test sprint-summary
    const sprintRes = await mockServer.prompts["sprint-summary"].handler({
      projectId
    });
    expect(sprintRes.messages).toHaveLength(1);
    expect(sprintRes.messages[0].role).toBe("user");
    expect(sprintRes.messages[0].content.text).toContain("sprint summary");
    expect(sprintRes.messages[0].content.text).toContain("Data Encryption");

    // Test bug-analysis
    const bugRes = await mockServer.prompts["bug-analysis"].handler({
      projectId
    });
    expect(bugRes.messages).toHaveLength(1);
    expect(bugRes.messages[0].role).toBe("user");
    expect(bugRes.messages[0].content.text).toContain("bug analysis");
    expect(bugRes.messages[0].content.text).toContain("Null Pointer Exception");

    // Test requirement-summary
    const reqRes = await mockServer.prompts["requirement-summary"].handler({
      projectId
    });
    expect(reqRes.messages).toHaveLength(1);
    expect(reqRes.messages[0].role).toBe("user");
    expect(reqRes.messages[0].content.text).toContain("requirement summary");
    expect(reqRes.messages[0].content.text).toContain("Data Encryption");
  });
});
