import { z } from "zod";

export function registerDocumentationGeneratorPrompt(server, service) {
  server.prompt(
    "documentation-generator",
    "Generate documentation prompt based on architecture, requirements, decisions, and API memories",
    { projectId: z.string().describe("Project ID to generate docs for") },
    async ({ projectId }) => {
      const summary = await service.summarizeProject(projectId, [
        "architecture",
        "requirement",
        "decision",
        "documentation",
        "api"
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
              text: `Generate technical documentation for project '${projectId}' using the following project context and specifications:\n\n${summary.summaryText}`
            }
          }
        ]
      };
    }
  );
}
