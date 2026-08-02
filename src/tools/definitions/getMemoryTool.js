import { z } from "zod";

export function registerGetMemoryTool(server, service) {
  server.tool(
    "get_memory",
    "Retrieve a specific memory by its database ID",
    {
      id: z.string().describe("Unique database ID of the memory item")
    },
    async ({ id }) => {
      const memory = await service.getMemory(id);
      return {
        resultType: "complete",
        content: [
          {
            type: "text",
            text: JSON.stringify(memory, null, 2)
          }
        ]
      };
    }
  );
}
