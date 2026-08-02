import { z } from "zod";

export function registerSummarizeProjectTool(server, service) {
  server.tool(
    "summarize_project",
    "Generate a formatted markdown knowledge summary for a project",
    {
      projectId: z.string().describe("Project ID to summarize"),
      types: z
        .array(z.string())
        .optional()
        .default([])
        .describe("Optional array of memory types to include")
    },
    async ({ projectId, types }) => {
      const summary = await service.summarizeProject(projectId, types);
      return {
        resultType: "complete",
        content: [
          {
            type: "text",
            text: summary.summaryText
          }
        ]
      };
    }
  );
}
