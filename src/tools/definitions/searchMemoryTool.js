import { z } from "zod";

export function registerSearchMemoryTool(server, service) {
  server.tool(
    "search_memory",
    "Full-text keyword search across titles, contents, and tags",
    {
      query: z.string().describe("Search term or phrase"),
      projectId: z
        .string()
        .optional()
        .describe("Scope search to specific project"),
      limit: z.number().optional().default(20).describe("Max items to return")
    },
    async ({ query, projectId, limit }) => {
      const results = await service.searchMemories(query, { projectId, limit });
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
