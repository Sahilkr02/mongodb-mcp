import { z } from "zod";

export function registerArchitectureReviewPrompt(server, service) {
  server.prompt(
    "architecture-review",
    "Generate an architecture review prompt based on stored decisions and architecture memories",
    { projectId: z.string().describe("Project ID to evaluate") },
    async ({ projectId }) => {
      const summary = await service.summarizeProject(projectId, [
        "decision",
        "architecture"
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
              text: `Perform a comprehensive architecture review for project '${projectId}' based on these stored memories:\n\n${summary.summaryText}`
            }
          }
        ]
      };
    }
  );
}
