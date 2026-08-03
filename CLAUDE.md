# STRICT RULE: EXCLUSIVE USE OF MONGODB MEMORY MCP SERVER FOR ALL MEMORY WORK

> **CRITICAL DIRECTIVE FOR ALL AI AGENTS & TOOLS**:
> All AI Agents (Antigravity, Claude, Cursor, VS Code, etc.) MUST **EXCLUSIVELY** use the connected **MongoDB Memory MCP Server** for any and all memory-related operations.
> 
> **DO NOT** use built-in local memory files, temporary scratchpads, or third-party memory tools. All project context, architectural decisions, bug diagnoses, developer notes, and feature requirements MUST be strictly stored in and retrieved from the MongoDB Memory MCP Server.

---

## 1. Allowed & Required MCP Memory Tools

Always use these standard MCP tools for memory work:

- **Context Retrieval**: `get_project_context`, `recent_memories`, resource `memory://project/{projectId}`
- **Memory Search**: `search_memory`, `search_by_tag`, `search_by_type`
- **Memory Creation**: `create_memory`, `add_decision`, `add_bug`, `add_note`
- **Memory Maintenance**: `get_memory`, `update_memory`, `delete_memory`

---

## 2. Mandatory Workflow

1. **Session Startup**: At the start of every session, call `get_project_context` to load project context from MongoDB MCP memory.
2. **Pre-flight Check**: Before writing code or making architectural changes, search existing decisions (`search_by_type` with `type: "decision"`) to enforce compliance with past architectural choices.
3. **Memory Logging**: Upon making technical decisions or fixing bugs, immediately log them to MongoDB MCP memory using `add_decision` or `add_bug`.
