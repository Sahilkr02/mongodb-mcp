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
    expect(config.TRANSPORT).toBe("stdio");
    expect(config.PORT).toBe(3000);
    expect(config.ENABLE_AUTH).toBe(false);
    expect(config.API_KEY).toBe("mcp_secret_key_dev");
    expect(config.JWT_SECRET).toBe("dev_secret_jwt_key_32_characters_min");
  });

  it("should parse custom HTTP transport and auth configuration", () => {
    const config = loadConfig({
      TRANSPORT: "http",
      PORT: "4000",
      ENABLE_AUTH: "true",
      API_KEY: "custom_key",
      JWT_SECRET: "custom_jwt_secret"
    });
    expect(config.TRANSPORT).toBe("http");
    expect(config.PORT).toBe(4000);
    expect(config.ENABLE_AUTH).toBe(true);
    expect(config.API_KEY).toBe("custom_key");
    expect(config.JWT_SECRET).toBe("custom_jwt_secret");
  });

  it("should throw error when invalid config is provided", () => {
    expect(() =>
      loadConfig({
        NODE_ENV: "invalid_env"
      })
    ).toThrow("Invalid environment configuration");

    expect(() =>
      loadConfig({
        TRANSPORT: "invalid_transport"
      })
    ).toThrow("Invalid environment configuration");

    expect(() =>
      loadConfig({
        PORT: "not_a_number"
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
