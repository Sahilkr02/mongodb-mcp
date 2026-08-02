import { z } from "zod";

export function registerRecentMemoriesTool(server, service) {
  server.tool(
    "recent_memories",
    "Fetch most recent memories for a project",
    {
      projectId: z
        .string()
        .optional()
        .describe("Project ID to retrieve recent memories for"),
      limit: z.number().optional().default(10).describe("Max items to return")
    },
    async ({ projectId, limit }) => {
      const results = await service.recentMemories(projectId, limit);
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
