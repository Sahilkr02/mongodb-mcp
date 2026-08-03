import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import jwt from "jsonwebtoken";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { DeveloperService } from "../../src/services/developerService.js";
import { ValidationError, NotFoundError } from "../../src/utils/errors.js";
import { config } from "../../src/config/index.js";

describe("DeveloperService", () => {
  let mongod;
  let service;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    service = new DeveloperService();
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  describe("createProject", () => {
    it("should create a new project", async () => {
      const proj = await service.createProject({
        projectId: "crm-app",
        name: "CRM App",
        description: "Customer relations"
      });
      expect(proj.projectId).toBe("crm-app");
      expect(proj.name).toBe("CRM App");
      expect(proj.status).toBe("active");
    });

    it("should throw ValidationError if project already exists", async () => {
      await expect(
        service.createProject({
          projectId: "crm-app",
          name: "CRM App Duplicate"
        })
      ).rejects.toThrow(ValidationError);
    });
  });

  describe("listProjects", () => {
    it("should list active projects", async () => {
      await service.createProject({
        projectId: "billing-app",
        name: "Billing App"
      });
      const result = await service.listProjects();
      expect(result.items.length).toBeGreaterThanOrEqual(2);
      expect(result.total).toBeGreaterThanOrEqual(2);
    });
  });

  describe("getProject", () => {
    it("should fetch a project by projectId", async () => {
      const proj = await service.getProject("crm-app");
      expect(proj.projectId).toBe("crm-app");
    });

    it("should throw NotFoundError if project does not exist", async () => {
      await expect(service.getProject("non-existent")).rejects.toThrow(
        NotFoundError
      );
    });
  });

  describe("registerDeveloper", () => {
    it("should register a new developer", async () => {
      const dev = await service.registerDeveloper({
        name: "Bob",
        email: "bob@acme.com",
        company: "Acme",
        projects: ["crm-app"]
      });
      expect(dev.developerId).toBeDefined();
      expect(dev.developerId).toMatch(/^dev_/);
      expect(dev.email).toBe("bob@acme.com");
    });

    it("should throw ValidationError if developer email already exists", async () => {
      await expect(
        service.registerDeveloper({ name: "Bob Dup", email: "bob@acme.com" })
      ).rejects.toThrow(ValidationError);
    });
  });

  describe("generateProjectApiKey", () => {
    it("should generate a project-bound API key", async () => {
      const dev = await service.registerDeveloper({
        name: "Alice",
        email: "alice@acme.com"
      });
      const key = await service.generateProjectApiKey({
        developerId: dev.developerId,
        projectId: "crm-app",
        name: "Prod Key"
      });
      expect(key.keyId).toBeDefined();
      expect(key.apiKey).toContain("mcp_key_proj_crm-app");
      expect(key.projectId).toBe("crm-app");
      expect(key.developerId).toBe(dev.developerId);
    });

    it("should throw NotFoundError if developer does not exist", async () => {
      await expect(
        service.generateProjectApiKey({
          developerId: "dev_fake",
          projectId: "crm-app",
          name: "Test Key"
        })
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("generateProjectJwtToken", () => {
    it("should generate a signed JWT token with project scope", async () => {
      const dev = await service.registerDeveloper({
        name: "Charlie",
        email: "charlie@acme.com",
        company: "Acme Corp"
      });
      const res = await service.generateProjectJwtToken({
        developerId: dev.developerId,
        projectId: "crm-app",
        role: "admin"
      });
      expect(res.token).toBeDefined();
      const decoded = jwt.verify(res.token, config.JWT_SECRET);
      expect(decoded.developerId).toBe(dev.developerId);
      expect(decoded.projectId).toBe("crm-app");
      expect(decoded.role).toBe("admin");
      expect(decoded.company).toBe("Acme Corp");
    });

    it("should throw NotFoundError if developer does not exist", async () => {
      await expect(
        service.generateProjectJwtToken({
          developerId: "dev_fake",
          projectId: "crm-app"
        })
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("revokeApiKey", () => {
    it("should revoke an active API key", async () => {
      const dev = await service.registerDeveloper({
        name: "Dave",
        email: "dave@acme.com"
      });
      const key = await service.generateProjectApiKey({
        developerId: dev.developerId,
        projectId: "crm-app",
        name: "Key To Revoke"
      });
      const res = await service.revokeApiKey(key.keyId);
      expect(res.success).toBe(true);
      expect(res.keyId).toBe(key.keyId);
    });

    it("should throw NotFoundError if key is invalid or already revoked", async () => {
      await expect(service.revokeApiKey("key_nonexistent")).rejects.toThrow(
        NotFoundError
      );
    });
  });

  describe("getDeveloperProfile", () => {
    it("should return developer profile and active keys", async () => {
      const dev = await service.registerDeveloper({
        name: "Eve",
        email: "eve@acme.com"
      });
      await service.generateProjectApiKey({
        developerId: dev.developerId,
        projectId: "crm-app",
        name: "Eve Key 1"
      });
      const profile = await service.getDeveloperProfile(dev.developerId);
      expect(profile.developer.email).toBe("eve@acme.com");
      expect(profile.activeKeys.length).toBe(1);
    });

    it("should throw NotFoundError if developer does not exist", async () => {
      await expect(service.getDeveloperProfile("dev_fake")).rejects.toThrow(
        NotFoundError
      );
    });
  });
});
