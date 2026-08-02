import { z } from "zod";
import { MEMORY_TYPES } from "../../models/memoryTypes.js";

export function registerCreateMemoryTool(server, service) {
  server.tool(
    "create_memory",
    "Store a new memory item for an AI agent or project",
    {
      projectId: z.string().describe("Unique identifier for the project"),
      type: z.enum(MEMORY_TYPES).describe("Category of memory"),
      title: z.string().describe("Short headline or summary title"),
      content: z.string().describe("Detailed memory content"),
      tags: z
        .array(z.string())
        .optional()
        .default([])
        .describe("Searchable tag list"),
      metadata: z
        .record(z.any())
        .optional()
        .default({})
        .describe("Custom key-value pairs")
    },
    async (params) => {
      const memory = await service.createMemory(params);
      return {
        resultType: "complete",
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { message: "Memory created successfully", memory },
              null,
              2
            )
          }
        ]
      };
    }
  );
}
