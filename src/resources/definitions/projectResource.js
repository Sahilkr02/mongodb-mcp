import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerProjectResource(server, service) {
  server.resource(
    "project-context",
    new ResourceTemplate("memory://project/{projectId}", { list: undefined }),
    async (uri, { projectId }) => {
      const context = await service.getProjectContext(projectId);
      return {
        resultType: "complete",
        ttlMs: 300000,
        cacheScope: "project",
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify(context, null, 2),
            mimeType: "application/json"
          }
        ]
      };
    }
  );
}
