# STRICT RULE: EXCLUSIVE USE OF MONGODB MEMORY MCP SERVER FOR ALL MEMORY WORK

> **CRITICAL DIRECTIVE**: All AI Agents and Tools MUST exclusively use the connected **MongoDB Memory MCP Server** tools (`create_memory`, `get_memory`, `search_memory`, `list_memories`, `get_project_context`, `add_decision`, `add_bug`, `add_note`) for ANY AND ALL memory-related tasks.
> 
> **DO NOT** use any built-in local memory files, temporary scratchpads, or third-party memory plugins. Every piece of project context, architectural decision, bug fix, and feature requirement MUST be saved to and retrieved from the MongoDB Memory MCP Server.

---

## 1. Session Startup & Context Initialization

At the beginning of every task or conversation session:
1. **Fetch Project Context**: Call the `get_project_context` tool or read `memory://project/{projectId}` to inspect project memory stats, recent decisions, open bugs, and requirements.
2. **Retrieve Recent Memory Stream**: Call `recent_memories` with `{ "projectId": "<projectId>", "limit": 10 }` to catch up on the latest developer activities.

---

## 2. Pre-Implementation Search Gate

Before making any major architectural changes, refactoring code, or creating new features:
1. **Search Prior Decisions**: Call `search_by_type` with `{ "projectId": "<projectId>", "type": "decision" }` to ensure proposed changes align with established architecture decisions.
2. **Search Historical Bugs**: Call `search_by_type` with `{ "projectId": "<projectId>", "type": "bug" }` to avoid repeating past bugs.

---

## 3. Mandatory Memory Persistence Protocol

As implementation progresses or completes:
1. **Log Architectural Decisions**: Whenever making a technical or design choice, immediately call `add_decision` (or `create_memory` with `type: "decision"`).
2. **Record Bug Fixes & Diagnoses**: When resolving a bug or failure, immediately log the root cause and fix using `add_bug` (or `create_memory` with `type: "bug"`).
3. **Log Notes & Learnings**: For key developer notes, call `add_note`.
