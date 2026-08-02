import { z } from "zod";

export function registerListMemoriesTool(server, service) {
  server.tool(
    "list_memories",
    "List memories for a project with optional pagination and type filter",
    {
      projectId: z
        .string()
        .optional()
        .describe("Filter memories by project ID"),
      type: z.string().optional().describe("Filter memories by type"),
      limit: z.number().optional().default(20).describe("Max items to return"),
      skip: z.number().optional().default(0).describe("Number of items to skip")
    },
    async (params) => {
      const result = await service.listMemories(params);
      return {
        resultType: "complete",
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2)
          }
        ]
      };
    }
  );
}
