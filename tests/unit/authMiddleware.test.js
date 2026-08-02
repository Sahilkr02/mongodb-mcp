import { describe, it, expect } from "vitest";
import jwt from "jsonwebtoken";
import { createAuthMiddleware } from "../../src/middleware/authMiddleware.js";

describe("Stateless Auth Middleware", () => {
  const secret = "test_jwt_secret_32_characters_min";
  const apiKey = "test_api_key_secret";
  const middleware = createAuthMiddleware({
    apiKey,
    jwtSecret: secret,
    enabled: true
  });

  it("should allow request with valid X-API-Key header", () => {
    let nextCalled = false;
    const req = { headers: { "x-api-key": apiKey } };
    const res = {
      status: () => res,
      json: () => res
    };

    middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.auth).toEqual({ type: "api_key", role: "admin" });
  });

  it("should allow request with API key passed as Bearer token", () => {
    let nextCalled = false;
    const req = { headers: { authorization: `Bearer ${apiKey}` } };
    const res = {
      status: () => res,
      json: () => res
    };

    middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.auth).toEqual({ type: "api_key", role: "admin" });
  });

  it("should allow request with valid Bearer JWT token", () => {
    const payload = { userId: "user-1", tenantId: "tenant-a" };
    const token = jwt.sign(payload, secret);
    let nextCalled = false;
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {
      status: () => res,
      json: () => res
    };

    middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.auth.userId).toBe("user-1");
    expect(req.auth.tenantId).toBe("tenant-a");
  });

  it("should reject request with invalid JWT token with 403", () => {
    let statusCode = 0;
    let jsonResponse = null;
    const invalidToken = jwt.sign({ userId: "user-1" }, "wrong_secret");
    const req = { headers: { authorization: `Bearer ${invalidToken}` } };
    const res = {
      status: (code) => {
        statusCode = code;
        return res;
      },
      json: (data) => {
        jsonResponse = data;
        return res;
      }
    };

    let nextCalled = false;
    middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(false);
    expect(statusCode).toBe(403);
    expect(jsonResponse.error).toBe("Forbidden: Invalid or expired token");
  });

  it("should reject request with missing credentials with 401", () => {
    let statusCode = 0;
    let jsonResponse = null;
    const req = { headers: {} };
    const res = {
      status: (code) => {
        statusCode = code;
        return res;
      },
      json: (data) => {
        jsonResponse = data;
        return res;
      }
    };

    let nextCalled = false;
    middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(false);
    expect(statusCode).toBe(401);
    expect(jsonResponse.error).toBe("Unauthorized");
  });

  it("should bypass auth when enabled is false", () => {
    const disabledMiddleware = createAuthMiddleware({
      apiKey,
      jwtSecret: secret,
      enabled: false
    });
    let nextCalled = false;
    const req = { headers: {} };
    const res = {
      status: () => res,
      json: () => res
    };

    disabledMiddleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.auth).toEqual({ type: "anonymous" });
  });
});
