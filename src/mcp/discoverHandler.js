import { SUPPORTED_PROTOCOL_VERSIONS } from "../models/mcpSpecConstants.js";

export function handleServerDiscover() {
  return {
    resultType: "complete",
    protocolVersion: "2026-07-28",
    supportedProtocolVersions: SUPPORTED_PROTOCOL_VERSIONS,
    serverInfo: {
      name: "mongodb-memory-mcp",
      version: "1.0.0"
    },
    capabilities: {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false },
      prompts: { listChanged: false }
    }
  };
}
