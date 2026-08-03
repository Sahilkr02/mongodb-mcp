# Project Overview: MongoDB Memory MCP Server

## 1. Project Information

- **Project Name**: `mongodb-memory-mcp` (MongoDB Memory Model Context Protocol Server)
- **Version**: `1.0.0`
- **MCP Specification**: `2026-07-28`
- **License**: MIT
- **Repository Path**: `/Users/sahil/Projects/mongodb-mcp`

---

## 2. Business Domain & Purpose

In modern software development, AI agents (such as Claude Desktop, Cursor, Antigravity, and custom LLM workflows) interact with codebases across fragmented sessions. Without long-term state persistence, AI assistants lose context regarding past architectural decisions, recorded bugs, feature specifications, and developer guidelines upon session resets.

The **MongoDB Memory MCP Server** solves this fundamental context-loss problem by providing a production-grade, collaborative **long-term memory engine**. It exposes a standardized Model Context Protocol interface backed by MongoDB 7.0, allowing AI agents and human developers to write, query, search, update, soft-delete, and summarize memories seamlessly across project lifecycles.

---

## 3. Key Problems Solved

1. **AI Agent Context Persistence**: Retains project context, data models, bug root causes, and architectural choices across separate chat sessions and agents.
2. **Multi-Agent & Multi-Developer Isolation**: Supports strict project-bound isolation (`projectId`) and multi-tenant security via API keys and signed JWTs.
3. **Cross-IDE Standards Alignment**: Automatically enforces architectural guidelines through dynamic prompts (`architecture-review`, `code-review`, `bug-analysis`).
4. **Dual Transport Flexibility**: Serves local desktop IDEs via Stdio transport and remote network agents via Streamable HTTP / SSE transports on `http://localhost:3000`.

---

## 4. Core Capabilities & Features

- **15 Modular MCP Tools**: `create_memory`, `get_memory`, `update_memory`, `delete_memory`, `list_memories`, `search_memory`, `search_by_tag`, `search_by_type`, `recent_memories`, `vector_search_memory`, `get_project_context`, `summarize_project`, `add_note`, `add_bug`, `add_decision`.
- **6 Dynamic Context Resources (`memory://`)**: `memory://project/{projectId}`, `memory://decision/{projectId}`, `memory://bugs/{projectId}`, `memory://requirements/{projectId}`, `memory://architecture/{projectId}`, `memory://notes/{projectId}`.
- **6 AI Prompt Templates**: Reusable prompt generators for code reviews, architecture reviews, documentation synthesis, and sprint summaries.
- **Developer Onboarding & REST Management APIs**: Complete REST API suite backed by MongoDB (`projects`, `developers`, `api_keys`) for runtime project registration and key generation.
- **Case-Insensitive Regex Search**: Case-insensitive `projectId` matching ensuring `TodoNative`, `todonative`, and `TODONATIVE` match 100% reliably.
- **Auto-Generated Postman Collection**: Live export at `GET /postman.json` v2.1.0.

---

## 5. Technical Stack Summary

| Layer | Technology / Dependency | Version | Purpose |
|---|---|---|---|
| **Runtime** | Node.js (ES Modules) | `>=20.0.0` | Server runtime environment |
| **Framework / HTTP** | Express | `^4.21.2` | REST & Streamable HTTP SSE server |
| **Protocol SDK** | `@modelcontextprotocol/sdk` | `^1.5.0` | Official MCP protocol implementation |
| **Database** | MongoDB Native Driver | `^6.12.0` | Native MongoDB client driver |
| **Validation** | Zod | `^3.24.1` | Type-safe runtime schema validation |
| **Security & Auth** | `jsonwebtoken`, `cors` | `^9.0.2`, `^2.8.5` | JWT verification & CORS handling |
| **Logger** | Winston | `^3.17.0` | Stderr-safe structured JSON logging |
| **Testing** | Vitest & `mongodb-memory-server` | `^3.0.4`, `^10.1.3` | In-memory integration testing (99 tests) |

---

## 6. Current Development Status

- **Status**: `Production-Ready (v1.0.0)`
- **MCP Spec Compliance**: Full compliance with 2026-07-28 MCP Specification.
- **Test Suite**: **99/99 passing tests** across 21 test suites.
- **Linting**: 0 ESLint errors/warnings (`npm run lint`).
