export const MCP_SPEC_VERSION = "2026-07-28";
export const SUPPORTED_PROTOCOL_VERSIONS = ["2026-07-28", "2024-11-05"];

export const MCP_ERROR_CODES = {
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602, // Renumbered Resource/Params NotFound
  INTERNAL_ERROR: -32603,
  HEADER_MISMATCH: -32020,
  MISSING_CLIENT_CAPABILITY: -32021,
  UNSUPPORTED_PROTOCOL_VERSION: -32022
};

export class McpSpecError extends Error {
  constructor(message, code = MCP_ERROR_CODES.INTERNAL_ERROR, data = null) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.data = data;
  }
}

export class HeaderMismatchError extends McpSpecError {
  constructor(message = "Mcp-Method header does not match RPC body method") {
    super(message, MCP_ERROR_CODES.HEADER_MISMATCH);
  }
}

export class UnsupportedProtocolVersionError extends McpSpecError {
  constructor(version) {
    super(
      `Unsupported protocol version: ${version}`,
      MCP_ERROR_CODES.UNSUPPORTED_PROTOCOL_VERSION
    );
  }
}
