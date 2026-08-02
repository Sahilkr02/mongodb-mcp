import { z } from "zod";

export function registerAddBugTool(server, service) {
  server.tool(
    "add_bug",
    "Shortcut to log a bug memory for a project",
    {
      projectId: z.string().describe("Unique identifier for the project"),
      title: z.string().describe("Bug headline or summary"),
      content: z
        .string()
        .describe("Bug report details, reproduction steps, or resolution"),
      tags: z
        .array(z.string())
        .optional()
        .default([])
        .describe("Searchable tags")
    },
    async ({ projectId, title, content, tags = [] }) => {
      const combinedTags = Array.from(new Set(["bug", ...tags]));
      const memory = await service.createMemory({
        projectId,
        type: "bug",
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
              { message: "Bug logged successfully", memory },
              null,
              2
            )
          }
        ]
      };
    }
  );
}
