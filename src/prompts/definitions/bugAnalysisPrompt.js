import { z } from "zod";

export function registerBugAnalysisPrompt(server, service) {
  server.prompt(
    "bug-analysis",
    "Generate a bug analysis prompt based on stored bug memories",
    { projectId: z.string().describe("Project ID to diagnose") },
    async ({ projectId }) => {
      const summary = await service.summarizeProject(projectId, ["bug"]);
      return {
        resultType: "complete",
        ttlMs: 300000,
        cacheScope: "project",
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Analyze the following recorded bug analysis entries for project '${projectId}' and suggest root cause preventions:\n\n${summary.summaryText}`
            }
          }
        ]
      };
    }
  );
}
