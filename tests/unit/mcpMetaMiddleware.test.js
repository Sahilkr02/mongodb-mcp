import { describe, it, expect, vi } from "vitest";
import { parseMcpMeta } from "../../src/middleware/mcpMetaMiddleware.js";
import { logger } from "../../src/utils/logger.js";

describe("mcpMetaMiddleware", () => {
  it("should parse default _meta values when params._meta is missing", () => {
    const req = { body: {} };
    const res = {};
    const next = vi.fn();

    parseMcpMeta(req, res, next);

    expect(req.mcpMeta).toEqual({
      protocolVersion: "2026-07-28",
      clientCapabilities: {},
      logLevel: "info"
    });
    expect(next).toHaveBeenCalled();
  });

  it("should parse custom _meta fields and update logger.level if logLevel is provided", () => {
    const req = {
      body: {
        params: {
          _meta: {
            "io.modelcontextprotocol/protocolVersion": "2026-07-28",
            "io.modelcontextprotocol/clientCapabilities": {
              roots: { listChanged: true }
            },
            "io.modelcontextprotocol/logLevel": "debug"
          }
        }
      }
    };
    const res = {};
    const next = vi.fn();

    parseMcpMeta(req, res, next);

    expect(req.mcpMeta).toEqual({
      protocolVersion: "2026-07-28",
      clientCapabilities: { roots: { listChanged: true } },
      logLevel: "debug"
    });
    expect(logger.level).toBe("debug");
    expect(next).toHaveBeenCalled();
  });
});
