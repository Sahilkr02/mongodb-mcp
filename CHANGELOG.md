# Changelog

All notable changes to the **MongoDB Memory MCP Server** project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-08-03

### Added
- **MCP 2026-07-28 Specification Compliance**: Mandatory `server/discover` RPC, Streamable HTTP Transport over `POST /messages`, `resultType: "complete"`, `ttlMs` / `cacheScope` indicators, and deterministic tool sorting.
- **15 Modular MCP Tools**: `create_memory`, `get_memory`, `update_memory`, `delete_memory`, `list_memories`, `search_memory`, `search_by_tag`, `search_by_type`, `recent_memories`, `vector_search_memory`, `get_project_context`, `summarize_project`, `add_note`, `add_bug`, `add_decision`.
- **6 Dynamic Resources (`memory://`)**: Context URIs for project summary, decisions, bugs, requirements, architecture, and notes.
- **6 AI Prompt Templates**: Reusable templates for architecture reviews, code reviews, bug analysis, documentation generation, and sprint summaries.
- **Developer Onboarding REST APIs**: Management endpoints for projects (`/api/projects`), developers (`/api/developers`), API keys (`/api/keys`), and JWT tokens (`/api/tokens`).
- **Dynamic Auth & Project Isolation**: Automatic project binding (`req.auth.projectId`) via dynamic MongoDB API key lookup.
- **Case-Insensitive Regex Search**: Case-insensitive `projectId` matching across all MongoDB queries.
- **Postman Collection Export**: Downloadable Postman collection v2.1.0 available live at `GET /postman.json`.
- **Comprehensive Documentation Suite**: 11 detailed architecture, database, security, and onboarding guides.
- **Vitest & In-Memory Test Suite**: **99 unit & integration tests passing** across 21 test suites (`vitest` + `mongodb-memory-server`).
