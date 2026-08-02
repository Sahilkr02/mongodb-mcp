import { z } from "zod";

export function registerDeleteMemoryTool(server, service) {
  server.tool(
    "delete_memory",
    "Delete a memory entry by ID (soft delete by default)",
    {
      id: z.string().describe("Database ID of the memory to delete"),
      permanent: z
        .boolean()
        .optional()
        .default(false)
        .describe("Whether to hard delete permanently")
    },
    async ({ id, permanent }) => {
      const result = await service.deleteMemory(id, permanent);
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
