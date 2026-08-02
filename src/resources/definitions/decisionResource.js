import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerDecisionResource(server, service) {
  server.resource(
    "project-decisions",
    new ResourceTemplate("memory://decision/{projectId}", { list: undefined }),
    async (uri, { projectId }) => {
      const list = await service.listMemories({ projectId, type: "decision" });
      return {
        resultType: "complete",
        ttlMs: 300000,
        cacheScope: "project",
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify(list, null, 2),
            mimeType: "application/json"
          }
        ]
      };
    }
  );
}
