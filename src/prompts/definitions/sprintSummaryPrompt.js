import { z } from "zod";

export function registerSprintSummaryPrompt(server, service) {
  server.prompt(
    "sprint-summary",
    "Generate a sprint summary prompt combining all recent project memories and activities",
    { projectId: z.string().describe("Project ID for sprint summary") },
    async ({ projectId }) => {
      const summary = await service.summarizeProject(projectId, []);
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Generate a detailed sprint summary report for project '${projectId}' from these recorded memories:\n\n${summary.summaryText}`
            }
          }
        ]
      };
    }
  );
}
