import { z } from "zod";

export function registerUpdateMemoryTool(server, service) {
  server.tool(
    "update_memory",
    "Update an existing memory entry",
    {
      id: z.string().describe("Database ID of the memory item to update"),
      title: z.string().optional().describe("Updated headline or title"),
      content: z.string().optional().describe("Updated memory content"),
      tags: z.array(z.string()).optional().describe("Updated searchable tags"),
      metadata: z.record(z.any()).optional().describe("Updated custom metadata")
    },
    async (params) => {
      const updated = await service.updateMemory(params);
      return {
        resultType: "complete",
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { message: "Memory updated successfully", updated },
              null,
              2
            )
          }
        ]
      };
    }
  );
}
