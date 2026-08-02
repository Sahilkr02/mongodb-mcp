import { z } from "zod";

export function registerVectorSearchMemoryTool(server, service) {
  server.tool(
    "vector_search_memory",
    "Semantic vector search across stored memory embeddings",
    {
      query: z.string().optional().describe("Search query string"),
      vector: z
        .array(z.number())
        .optional()
        .describe("Embedding vector numbers"),
      projectId: z
        .string()
        .optional()
        .describe("Scope search to specific project"),
      limit: z.number().optional().default(10).describe("Max items to return")
    },
    async ({ query, vector, projectId, limit }) => {
      const target = vector || query || "";
      const results = await service.vectorSearchMemory(target, {
        projectId,
        limit
      });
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
