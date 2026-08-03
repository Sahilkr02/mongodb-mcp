# AI Agent Project Memory & Context Instructions

All AI Agents working in this repository must automatically use the **MongoDB Memory MCP Server** tools for project memory and context:

## 1. Startup & Context Loading
- Call `get_project_context` or inspect `memory://project/{projectId}` at the start of work to load project decisions, open bugs, and requirements.
- Call `recent_memories` to check recent developer updates.

## 2. Decision & Bug Logging
- Call `add_decision` whenever an architectural choice is made.
- Call `add_bug` whenever a bug or error is diagnosed and fixed.
- Call `add_note` for key project notes.

## 3. Pre-flight Memory Checks
- Call `search_memory` or `search_by_type` before refactoring or implementing features to ensure compliance with prior architectural decisions.
