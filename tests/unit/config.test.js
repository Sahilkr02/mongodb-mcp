import { describe, it, expect } from "vitest";
import { loadConfig } from "../../src/config/index.js";
import {
  AppError,
  NotFoundError,
  ValidationError,
  DatabaseError
} from "../../src/utils/errors.js";

describe("Config & Error Utils", () => {
  it("should validate default configuration successfully", () => {
    const config = loadConfig({
      MONGODB_URI: "mongodb://localhost:27017/test_db",
      NODE_ENV: "test"
    });
    expect(config.MONGODB_URI).toBe("mongodb://localhost:27017/test_db");
    expect(config.LOG_LEVEL).toBe("info");
    expect(config.NODE_ENV).toBe("test");
  });

  it("should throw error when invalid config is provided", () => {
    expect(() =>
      loadConfig({
        NODE_ENV: "invalid_env"
      })
    ).toThrow("Invalid environment configuration");
  });

  it("should create AppError instances with correct properties", () => {
    const appErr = new AppError("Internal error", 500, "INTERNAL_ERROR");
    expect(appErr).toBeInstanceOf(Error);
    expect(appErr).toBeInstanceOf(AppError);
    expect(appErr.statusCode).toBe(500);
    expect(appErr.code).toBe("INTERNAL_ERROR");

    const notFoundErr = new NotFoundError("Memory not found");
    expect(notFoundErr).toBeInstanceOf(AppError);
    expect(notFoundErr.statusCode).toBe(404);
    expect(notFoundErr.code).toBe("NOT_FOUND");

    const valErr = new ValidationError("Invalid field");
    expect(valErr).toBeInstanceOf(AppError);
    expect(valErr.statusCode).toBe(400);
    expect(valErr.code).toBe("VALIDATION_ERROR");

    const dbErr = new DatabaseError("Connection failed");
    expect(dbErr).toBeInstanceOf(AppError);
    expect(dbErr.statusCode).toBe(500);
    expect(dbErr.code).toBe("DATABASE_ERROR");
  });
});
