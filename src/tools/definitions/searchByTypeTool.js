import { z } from "zod";
import { MEMORY_TYPES } from "../../models/memoryTypes.js";

export function registerSearchByTypeTool(server, service) {
  server.tool(
    "search_by_type",
    "Filter memories by memory type (e.g. decision, bug, requirement)",
    {
      type: z.enum(MEMORY_TYPES).describe("Memory category/type"),
      projectId: z
        .string()
        .optional()
        .describe("Scope search to specific project"),
      limit: z.number().optional().default(20).describe("Max items to return")
    },
    async ({ type, projectId, limit }) => {
      const results = await service.searchByType(type, { projectId, limit });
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
