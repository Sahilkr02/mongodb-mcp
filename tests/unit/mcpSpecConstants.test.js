import { describe, it, expect } from "vitest";
import {
  MCP_SPEC_VERSION,
  SUPPORTED_PROTOCOL_VERSIONS,
  MCP_ERROR_CODES,
  McpSpecError,
  HeaderMismatchError,
  UnsupportedProtocolVersionError
} from "../../src/models/mcpSpecConstants.js";
import { NotFoundError } from "../../src/utils/errors.js";

describe("MCP Spec Constants & Error Codes", () => {
  it("should define correct 2026-07-28 specification constants", () => {
    expect(MCP_SPEC_VERSION).toBe("2026-07-28");
    expect(SUPPORTED_PROTOCOL_VERSIONS).toEqual(["2026-07-28", "2024-11-05"]);
  });

  it("should define correct 2026-07-28 specification error codes", () => {
    expect(MCP_ERROR_CODES.INVALID_PARAMS).toBe(-32602);
    expect(MCP_ERROR_CODES.HEADER_MISMATCH).toBe(-32020);
    expect(MCP_ERROR_CODES.MISSING_CLIENT_CAPABILITY).toBe(-32021);
    expect(MCP_ERROR_CODES.UNSUPPORTED_PROTOCOL_VERSION).toBe(-32022);
  });

  it("should create McpSpecError hierarchy with correct codes", () => {
    const specErr = new McpSpecError("Generic spec error", -32600);
    expect(specErr.message).toBe("Generic spec error");
    expect(specErr.code).toBe(-32600);

    const headerErr = new HeaderMismatchError(
      "Mcp-Method header 'tools/call' does not match body 'tools/list'"
    );
    expect(headerErr.code).toBe(-32020);
    expect(headerErr.message).toBe(
      "Mcp-Method header 'tools/call' does not match body 'tools/list'"
    );

    const versionErr = new UnsupportedProtocolVersionError("2020-01-01");
    expect(versionErr.code).toBe(-32022);
    expect(versionErr.message).toBe("Unsupported protocol version: 2020-01-01");
  });

  it("should update NotFoundError code to -32602", () => {
    const notFound = new NotFoundError("Resource not found");
    expect(notFound.code).toBe(-32602);
    expect(notFound.statusCode).toBe(404);
  });
});
