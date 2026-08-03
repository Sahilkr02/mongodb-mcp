import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { ProjectRepository } from "../../src/repositories/projectRepository.js";
import { DeveloperRepository } from "../../src/repositories/developerRepository.js";
import { ApiKeyRepository } from "../../src/repositories/apiKeyRepository.js";

describe("Management Repositories", () => {
  let mongod;
  let projRepo;
  let devRepo;
  let keyRepo;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    projRepo = new ProjectRepository();
    devRepo = new DeveloperRepository();
    keyRepo = new ApiKeyRepository();
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  describe("ProjectRepository", () => {
    it("should create and fetch a project", async () => {
      const proj = await projRepo.create({
        projectId: "p-1",
        name: "Project One",
        description: "Desc 1"
      });
      expect(proj.projectId).toBe("p-1");
      expect(proj.status).toBe("active");
      expect(proj.createdAt).toBeDefined();

      const fetched = await projRepo.findByProjectId("p-1");
      expect(fetched).not.toBeNull();
      expect(fetched.name).toBe("Project One");
    });

    it("should list projects with pagination", async () => {
      await projRepo.create({ projectId: "p-2", name: "Project Two" });
      const result = await projRepo.listProjects({ limit: 10, skip: 0 });
      expect(result.total).toBeGreaterThanOrEqual(2);
      expect(result.items.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("DeveloperRepository", () => {
    it("should create and find developer by developerId and email", async () => {
      const dev = await devRepo.create({
        developerId: "dev-1",
        name: "Alice",
        email: "alice@example.com",
        company: "Acme"
      });
      expect(dev.developerId).toBe("dev-1");
      expect(dev.status).toBe("active");

      const byId = await devRepo.findByDeveloperId("dev-1");
      expect(byId).not.toBeNull();
      expect(byId.name).toBe("Alice");

      const byEmail = await devRepo.findByEmail("alice@example.com");
      expect(byEmail).not.toBeNull();
      expect(byEmail.developerId).toBe("dev-1");
    });
  });

  describe("ApiKeyRepository", () => {
    it("should create and fetch an API key", async () => {
      const keyDoc = await keyRepo.createKey({
        keyId: "k-1",
        key: "mcp_key_test_123",
        developerId: "dev-1",
        projectId: "p-1",
        name: "Test Key"
      });
      expect(keyDoc.keyId).toBe("k-1");
      expect(keyDoc.isRevoked).toBe(false);

      const fetched = await keyRepo.findByKey("mcp_key_test_123");
      expect(fetched).not.toBeNull();
      expect(fetched.projectId).toBe("p-1");
    });

    it("should update lastUsedAt", async () => {
      await keyRepo.updateLastUsed("k-1");
      const fetched = await keyRepo.findByKey("mcp_key_test_123");
      expect(fetched.lastUsedAt).not.toBeNull();
    });

    it("should list active keys by developerId", async () => {
      const keys = await keyRepo.listByDeveloperId("dev-1");
      expect(keys.length).toBe(1);
      expect(keys[0].keyId).toBe("k-1");
    });

    it("should revoke API key and omit revoked keys from findByKey and listByDeveloperId", async () => {
      const revoked = await keyRepo.revokeKey("k-1");
      expect(revoked).toBe(true);

      const fetched = await keyRepo.findByKey("mcp_key_test_123");
      expect(fetched).toBeNull();

      const keys = await keyRepo.listByDeveloperId("dev-1");
      expect(keys.length).toBe(0);
    });
  });
});
