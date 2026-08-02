import { describe, it, expect } from "vitest";
import { handleServerDiscover } from "../../src/mcp/discoverHandler.js";

describe("Mandatory server/discover RPC", () => {
  it("should return server identity, supported versions, capabilities, and resultType: complete", () => {
    const response = handleServerDiscover();
    expect(response.resultType).toBe("complete");
    expect(response.serverInfo.name).toBe("mongodb-memory-mcp");
    expect(response.serverInfo.version).toBe("1.0.0");
    expect(response.supportedProtocolVersions).toContain("2026-07-28");
    expect(response.capabilities.tools).toBeDefined();
    expect(response.capabilities.resources).toBeDefined();
    expect(response.capabilities.prompts).toBeDefined();
  });
});
