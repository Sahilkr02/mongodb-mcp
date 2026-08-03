/* global fetch */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createHttpServer } from "../../src/transports/httpServer.js";

describe("Developer Onboarding & Project REST APIs", () => {
  let mongod;
  let serverInstance;
  const apiKey = "admin_master_key_secret_99";

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    const service = new MemoryService();
    const mcpServer = new McpServer({ name: "test-mcp", version: "1.0.0" });
    const app = createHttpServer({
      mcpServer,
      service,
      apiKey,
      jwtSecret: "test_secret_32_chars_long_min",
      enableAuth: true
    });
    serverInstance = app.listen(0);
  });

  afterAll(async () => {
    if (serverInstance) {
      await new Promise((r) => serverInstance.close(r));
    }
    await closeDatabase();
    if (mongod) {
      await mongod.stop();
    }
  });

  it("should create project, register developer, generate key, list projects, and revoke key via REST APIs", async () => {
    const address = serverInstance.address();
    const baseUrl = `http://localhost:${address.port}`;

    // 1. Create Project
    const projRes = await fetch(`${baseUrl}/api/projects/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-API-Key": apiKey
      },
      body: JSON.stringify({
        projectId: "crm-app",
        name: "CRM System",
        description: "Customer relationship system"
      })
    });
    expect(projRes.status).toBe(201);
    const projJson = await projRes.json();
    expect(projJson.projectId).toBe("crm-app");

    // 2. List Projects
    const listRes = await fetch(`${baseUrl}/api/projects`, {
      headers: { "X-Admin-API-Key": apiKey }
    });
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.total).toBe(1);

    // 3. Register Developer
    const devRes = await fetch(`${baseUrl}/api/developers/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-API-Key": apiKey
      },
      body: JSON.stringify({
        name: "Alice Developer",
        email: "alice@acme.com",
        company: "Acme Corp",
        projects: ["crm-app"]
      })
    });
    expect(devRes.status).toBe(201);
    const devJson = await devRes.json();
    expect(devJson.developerId).toBeDefined();

    // 4. Generate Project API Key
    const keyRes = await fetch(`${baseUrl}/api/keys/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-API-Key": apiKey
      },
      body: JSON.stringify({
        developerId: devJson.developerId,
        projectId: "crm-app",
        name: "CRM Prod Key"
      })
    });
    expect(keyRes.status).toBe(201);
    const keyJson = await keyRes.json();
    expect(keyJson.apiKey).toContain("mcp_key_proj_crm-app");
    expect(keyJson.keyId).toBeDefined();

    // 5. Generate Project JWT Token
    const tokenRes = await fetch(`${baseUrl}/api/tokens/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-API-Key": apiKey
      },
      body: JSON.stringify({
        developerId: devJson.developerId,
        projectId: "crm-app",
        role: "developer"
      })
    });
    expect(tokenRes.status).toBe(201);
    const tokenJson = await tokenRes.json();
    expect(tokenJson.token).toBeDefined();

    // 6. Revoke API Key
    const revokeRes = await fetch(`${baseUrl}/api/keys/revoke`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-API-Key": apiKey
      },
      body: JSON.stringify({ keyId: keyJson.keyId })
    });
    expect(revokeRes.status).toBe(200);
    const revokeJson = await revokeRes.json();
    expect(revokeJson.success).toBe(true);

    // 7. Get Developer Profile
    const profileRes = await fetch(
      `${baseUrl}/api/developers/${devJson.developerId}`,
      {
        headers: { "X-Admin-API-Key": apiKey }
      }
    );
    expect(profileRes.status).toBe(200);
    const profileJson = await profileRes.json();
    expect(profileJson.developer.name).toBe("Alice Developer");
  });
});
