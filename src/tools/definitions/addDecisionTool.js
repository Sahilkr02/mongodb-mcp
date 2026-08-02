import { z } from "zod";

export function registerAddDecisionTool(server, service) {
  server.tool(
    "add_decision",
    "Shortcut to log an architectural or technical decision memory for a project",
    {
      projectId: z.string().describe("Unique identifier for the project"),
      title: z.string().describe("Decision title"),
      content: z
        .string()
        .describe("Decision context, rationale, and consequences"),
      tags: z
        .array(z.string())
        .optional()
        .default([])
        .describe("Searchable tags")
    },
    async ({ projectId, title, content, tags = [] }) => {
      const combinedTags = Array.from(new Set(["decision", ...tags]));
      const memory = await service.createMemory({
        projectId,
        type: "decision",
        title,
        content,
        tags: combinedTags
      });
      return {
        resultType: "complete",
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { message: "Decision recorded successfully", memory },
              null,
              2
            )
          }
        ]
      };
    }
  );
}
