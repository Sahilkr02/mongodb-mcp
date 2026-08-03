import { describe, it, expect } from "vitest";
import { createProjectSchema } from "../../src/schemas/projectSchema.js";
import { createDeveloperSchema } from "../../src/schemas/developerSchema.js";
import { generateApiKeySchema } from "../../src/schemas/apiKeySchema.js";

describe("Management Schemas", () => {
  it("should validate project creation input", () => {
    const valid = {
      projectId: "crm-app",
      name: "CRM System",
      description: "Customer app",
      ownerDeveloperId: "dev-1"
    };
    expect(createProjectSchema.parse(valid).projectId).toBe("crm-app");
  });

  it("should validate developer registration input", () => {
    const valid = {
      name: "Alice",
      email: "alice@acme.com",
      company: "Acme",
      projects: ["crm-app"]
    };
    expect(createDeveloperSchema.parse(valid).email).toBe("alice@acme.com");
  });

  it("should validate API key generation input", () => {
    const valid = {
      developerId: "dev-1",
      projectId: "crm-app",
      name: "Prod Key"
    };
    expect(generateApiKeySchema.parse(valid).projectId).toBe("crm-app");
  });
});
