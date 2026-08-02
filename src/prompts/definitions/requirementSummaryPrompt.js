import { z } from "zod";

export function registerRequirementSummaryPrompt(server, service) {
  server.prompt(
    "requirement-summary",
    "Generate a requirement summary prompt based on recorded requirement memories",
    { projectId: z.string().describe("Project ID for requirement summary") },
    async ({ projectId }) => {
      const summary = await service.summarizeProject(projectId, [
        "requirement"
      ]);
      return {
        resultType: "complete",
        ttlMs: 300000,
        cacheScope: "project",
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Generate a requirement summary for project '${projectId}' from these recorded requirements:\n\n${summary.summaryText}`
            }
          }
        ]
      };
    }
  );
}
