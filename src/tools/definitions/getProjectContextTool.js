import { z } from "zod";

export function registerGetProjectContextTool(server, service) {
  server.tool(
    "get_project_context",
    "Get full context overview and statistics for a project",
    {
      projectId: z.string().describe("Project ID to get context for")
    },
    async ({ projectId }) => {
      const context = await service.getProjectContext(projectId);
      return {
        resultType: "complete",
        content: [
          {
            type: "text",
            text: JSON.stringify(context, null, 2)
          }
        ]
      };
    }
  );
}
