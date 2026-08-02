import { z } from "zod";

export function registerCodeReviewPrompt(server, service) {
  server.prompt(
    "code-review",
    "Generate a code review prompt based on recorded decisions, bugs, and requirements",
    { projectId: z.string().describe("Project ID to evaluate") },
    async ({ projectId }) => {
      const summary = await service.summarizeProject(projectId, [
        "decision",
        "bug",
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
              text: `Perform a thorough code review for project '${projectId}' against the following recorded decisions, bugs, and requirements:\n\n${summary.summaryText}`
            }
          }
        ]
      };
    }
  );
}
