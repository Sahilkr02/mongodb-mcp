import { describe, it, expect } from "vitest";
import {
  createMemorySchema,
  updateMemorySchema,
  queryMemorySchema
} from "../../src/schemas/memorySchema.js";

describe("Memory Schema Validation", () => {
  describe("createMemorySchema", () => {
    it("should validate valid memory creation input", () => {
      const valid = {
        projectId: "crm",
        type: "decision",
        title: "Use JWT",
        content: "Detailed content about JWT auth",
        tags: ["auth", "security"],
        metadata: { priority: "high" }
      };
      const parsed = createMemorySchema.parse(valid);
      expect(parsed.projectId).toBe("crm");
      expect(parsed.tags).toEqual(["auth", "security"]);
      expect(parsed.metadata).toEqual({ priority: "high" });
    });

    it("should reject invalid memory type", () => {
      const invalid = {
        projectId: "crm",
        type: "invalid_type",
        title: "Test",
        content: "Test content"
      };
      expect(() => createMemorySchema.parse(invalid)).toThrow();
    });

    it("should reject missing required fields", () => {
      const missingTitle = {
        projectId: "crm",
        type: "decision",
        content: "Test content"
      };
      expect(() => createMemorySchema.parse(missingTitle)).toThrow();
    });
  });

  describe("updateMemorySchema", () => {
    it("should validate valid memory update input", () => {
      const valid = {
        id: "507f1f77bcf86cd799439011",
        title: "Updated Title",
        tags: ["updated"]
      };
      const parsed = updateMemorySchema.parse(valid);
      expect(parsed.id).toBe("507f1f77bcf86cd799439011");
      expect(parsed.title).toBe("Updated Title");
      expect(parsed.tags).toEqual(["updated"]);
    });

    it("should reject update without id", () => {
      const invalid = {
        title: "Updated Title"
      };
      expect(() => updateMemorySchema.parse(invalid)).toThrow();
    });
  });

  describe("queryMemorySchema", () => {
    it("should apply default values for limit and skip", () => {
      const parsed = queryMemorySchema.parse({});
      expect(parsed.limit).toBe(20);
      expect(parsed.skip).toBe(0);
    });

    it("should validate query filters correctly", () => {
      const valid = {
        projectId: "crm",
        type: "bug",
        tag: "auth",
        query: "login failure",
        limit: 10,
        skip: 5
      };
      const parsed = queryMemorySchema.parse(valid);
      expect(parsed.projectId).toBe("crm");
      expect(parsed.type).toBe("bug");
      expect(parsed.limit).toBe(10);
      expect(parsed.skip).toBe(5);
    });

    it("should reject limit greater than 100", () => {
      const invalid = { limit: 150 };
      expect(() => queryMemorySchema.parse(invalid)).toThrow();
    });
  });
});
