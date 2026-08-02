import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerRequirementsResource(server, service) {
  server.resource(
    "project-requirements",
    new ResourceTemplate("memory://requirements/{projectId}", {
      list: undefined
    }),
    async (uri, { projectId }) => {
      const list = await service.listMemories({
        projectId,
        type: "requirement"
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
