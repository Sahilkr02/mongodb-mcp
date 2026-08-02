import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerArchitectureResource(server, service) {
  server.resource(
    "project-architecture",
    new ResourceTemplate("memory://architecture/{projectId}", {
      list: undefined
    }),
    async (uri, { projectId }) => {
      const list = await service.listMemories({
        projectId,
        type: "architecture"
      });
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
