import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerBugsResource(server, service) {
  server.resource(
    "project-bugs",
    new ResourceTemplate("memory://bugs/{projectId}", { list: undefined }),
    async (uri, { projectId }) => {
      const list = await service.listMemories({ projectId, type: "bug" });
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
