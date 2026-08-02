import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerNotesResource(server, service) {
  server.resource(
    "project-notes",
    new ResourceTemplate("memory://notes/{projectId}", { list: undefined }),
    async (uri, { projectId }) => {
      const list = await service.listMemories({ projectId, type: "note" });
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
