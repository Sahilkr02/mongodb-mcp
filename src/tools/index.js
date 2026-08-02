import { registerCreateMemoryTool } from "./definitions/createMemoryTool.js";
import { registerGetMemoryTool } from "./definitions/getMemoryTool.js";
import { registerUpdateMemoryTool } from "./definitions/updateMemoryTool.js";
import { registerDeleteMemoryTool } from "./definitions/deleteMemoryTool.js";
import { registerListMemoriesTool } from "./definitions/listMemoriesTool.js";
import { registerSearchMemoryTool } from "./definitions/searchMemoryTool.js";
import { registerSearchByTagTool } from "./definitions/searchByTagTool.js";
import { registerSearchByTypeTool } from "./definitions/searchByTypeTool.js";
import { registerRecentMemoriesTool } from "./definitions/recentMemoriesTool.js";
import { registerVectorSearchMemoryTool } from "./definitions/vectorSearchMemoryTool.js";
import { registerGetProjectContextTool } from "./definitions/getProjectContextTool.js";
import { registerSummarizeProjectTool } from "./definitions/summarizeProjectTool.js";
import { registerAddNoteTool } from "./definitions/addNoteTool.js";
import { registerAddBugTool } from "./definitions/addBugTool.js";
import { registerAddDecisionTool } from "./definitions/addDecisionTool.js";

export function registerTools(server, service) {
  registerCreateMemoryTool(server, service);
  registerGetMemoryTool(server, service);
  registerUpdateMemoryTool(server, service);
  registerDeleteMemoryTool(server, service);
  registerListMemoriesTool(server, service);
  registerSearchMemoryTool(server, service);
  registerSearchByTagTool(server, service);
  registerSearchByTypeTool(server, service);
  registerRecentMemoriesTool(server, service);
  registerVectorSearchMemoryTool(server, service);
  registerGetProjectContextTool(server, service);
  registerSummarizeProjectTool(server, service);
  registerAddNoteTool(server, service);
  registerAddBugTool(server, service);
  registerAddDecisionTool(server, service);
}
