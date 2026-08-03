import { describe, it, expect, vi } from "vitest";
import jwt from "jsonwebtoken";
import { createAuthMiddleware } from "../../src/middleware/authMiddleware.js";

describe("Stateless Auth Middleware", () => {
  const secret = "test_jwt_secret_32_characters_min";
  const apiKey = "test_api_key_secret";
  const mockApiKeyRepo = {
    findByKey: vi.fn(),
    updateLastUsed: vi.fn()
  };

  const middleware = createAuthMiddleware({
    apiKey,
    jwtSecret: secret,
    enabled: true,
    apiKeyRepo: mockApiKeyRepo
  });

  it("should allow request with valid X-API-Key header (Master Admin)", async () => {
    let nextCalled = false;
    const req = { headers: { "x-api-key": apiKey } };
    const res = {
      status: () => res,
      json: () => res
    };

    await middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.auth).toEqual({ type: "api_key", role: "admin" });
  });

  it("should look up project-bound API key from database", async () => {
    const projKey = "mcp_key_proj_crm_123456";
    mockApiKeyRepo.findByKey.mockResolvedValueOnce({
      keyId: "k-1",
      key: projKey,
      developerId: "dev-1",
      projectId: "crm-app",
      permissions: ["read", "write"]
    });
    mockApiKeyRepo.updateLastUsed.mockResolvedValueOnce(true);

    let nextCalled = false;
    const req = { headers: { "x-api-key": projKey } };
    const res = {
      status: () => res,
      json: () => res
    };

    await middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.auth.type).toBe("project_api_key");
    expect(req.auth.projectId).toBe("crm-app");
    expect(req.auth.developerId).toBe("dev-1");
    expect(mockApiKeyRepo.updateLastUsed).toHaveBeenCalledWith("k-1");
  });

  it("should allow request with API key passed as Bearer token", async () => {
    let nextCalled = false;
    const req = { headers: { authorization: `Bearer ${apiKey}` } };
    const res = {
      status: () => res,
      json: () => res
    };

    await middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.auth).toEqual({ type: "api_key", role: "admin" });
  });

  it("should allow request with valid Bearer JWT token", async () => {
    const payload = { userId: "user-1", tenantId: "tenant-a" };
    const token = jwt.sign(payload, secret);
    let nextCalled = false;
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {
      status: () => res,
      json: () => res
    };

    await middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.auth.userId).toBe("user-1");
    expect(req.auth.tenantId).toBe("tenant-a");
  });

  it("should reject request with invalid JWT token with 403", async () => {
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
    await middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(false);
    expect(statusCode).toBe(403);
    expect(jsonResponse.error).toBe("Forbidden: Invalid or expired token");
  });

  it("should reject request with missing credentials with 401", async () => {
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
    await middleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(false);
    expect(statusCode).toBe(401);
    expect(jsonResponse.error).toBe("Unauthorized");
  });

  it("should bypass auth when enabled is false", async () => {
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

    await disabledMiddleware(req, res, () => {
      nextCalled = true;
    });

    expect(nextCalled).toBe(true);
    expect(req.auth).toEqual({ type: "anonymous" });
  });
});
