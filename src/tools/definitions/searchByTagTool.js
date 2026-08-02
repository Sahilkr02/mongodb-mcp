import { z } from "zod";

export function registerSearchByTagTool(server, service) {
  server.tool(
    "search_by_tag",
    "Search memories matching specified tag(s)",
    {
      tags: z.array(z.string()).describe("List of tags to filter by"),
      projectId: z
        .string()
        .optional()
        .describe("Scope search to specific project"),
      limit: z.number().optional().default(20).describe("Max items to return")
    },
    async ({ tags, projectId, limit }) => {
      const results = await service.searchByTag(tags, { projectId, limit });
      return {
        resultType: "complete",
        content: [
          {
            type: "text",
            text: JSON.stringify(results, null, 2)
          }
        ]
      };
    }
  );
}
