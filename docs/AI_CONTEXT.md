# AI Assistant Context & Extension Guide

> **NOTICE FOR AI AGENTS (Claude, Cursor, Antigravity, Gemini, etc.)**:
> This document provides high-level architectural rules, coding standards, and extension patterns to enable AI coding assistants to modify or extend this codebase with 100% precision.

---

## 1. Architectural Rules & Invariants

1. **Mandatory ESM Imports**: Always append explicit `.js` extensions on all relative ESM imports (e.g. `import { config } from "./config/index.js"`).
2. **Stderr-Only Logging**: NEVER use `console.log()` inside server transport handlers or repository methods. Use `logger.info()` or `logger.error()` from `src/utils/logger.js` (which outputs strictly to `process.stderr`). Standard stdout output will corrupt the Stdio transport JSON-RPC stream!
3. **Case-Insensitive `projectId` Queries**: Always filter `projectId` using `buildProjectIdFilter(projectId)` in `MemoryRepository.js`.
4. **Streamable HTTP Body Passing**: Always pass `req.body` to `transport.handlePostMessage(req, res, req.body)` when an active SSE transport session exists.

---

## 2. Standard Pattern for Adding a New MCP Tool

1. **Create Handler File in `src/tools/definitions/`**:
   Example `myNewTool.js`:
   ```javascript
   import { z } from "zod";

   export const myNewTool = {
     name: "my_new_tool",
     description: "Description of what this tool does",
     schema: {
       projectId: z.string().describe("Target project ID"),
       param1: z.string().describe("Parameter 1")
     },
     handler: async (args, service) => {
       const result = await service.doSomething(args);
       return {
         content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
         resultType: "complete"
       };
     }
   };
   ```
2. **Register in `src/tools/index.js`**:
   Import `myNewTool` and register it inside `registerTools(server, service)`.
3. **Write Unit Test in `tests/unit/tools.test.js`**.
4. **Run Verification**: `npm run lint && npm test`.

---

## 3. Strict Memory MCP Rule Directive

All AI Agents working in this repository MUST exclusively use the connected **MongoDB Memory MCP Server** tools (`create_memory`, `get_memory`, `search_memory`, `list_memories`, `get_project_context`, `add_decision`, `add_bug`, `add_note`) for any memory work, adhering to [CLAUDE.md](file:///Users/sahil/Projects/mongodb-mcp/CLAUDE.md) and [.agents/rules/mcp-memory.md](file:///Users/sahil/Projects/mongodb-mcp/.agents/rules/mcp-memory.md).
