import { z } from "zod";

export function registerAddNoteTool(server, service) {
  server.tool(
    "add_note",
    "Shortcut to log a note memory for a project",
    {
      projectId: z.string().describe("Unique identifier for the project"),
      title: z.string().describe("Headline for the note"),
      content: z.string().describe("Detailed note content"),
      tags: z
        .array(z.string())
        .optional()
        .default([])
        .describe("Searchable tags")
    },
    async ({ projectId, title, content, tags }) => {
      const memory = await service.createMemory({
        projectId,
        type: "note",
        title,
        content,
        tags
      });
      return {
        resultType: "complete",
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { message: "Note added successfully", memory },
              null,
              2
            )
          }
        ]
      };
    }
  );
}
