# Production-Ready MongoDB Memory MCP Server for Agentic AI

[![CI](https://github.com/your-username/mongodb-memory-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/mongodb-memory-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)](https://nodejs.org/)
[![MCP Spec](https://img.shields.io/badge/MCP_Spec-2026--07--28-blue.svg)](https://modelcontextprotocol.io/)

A production-grade, collaborative **MongoDB Memory Model Context Protocol (MCP) Server** built from scratch using Node.js (ES Modules), MongoDB 7.0, and the official `@modelcontextprotocol/sdk`.

Acts as a persistent, long-term memory engine for AI agents (Claude Desktop, Cursor, VS Code, or custom AI agents), enabling them to store, search, update, delete, retrieve, and summarize structured project memories across developer workflows.

---

## 📖 Quick Links & Documentation

- **Complete User & Client Setup Guide**: [docs/USER_GUIDE.md](docs/USER_GUIDE.md) (Claude Desktop, Cursor, VS Code, Custom Node.js AI Agent, Users, Projects, API Keys & JWTs)
- **23-Part Masterclass Tutorial**: [docs/TUTORIAL.md](docs/TUTORIAL.md) (Full textbook covering concepts, architecture, step-by-step code, line breakdowns, Mermaid diagrams, quizzes, and solutions)
- **2026-07-28 Spec Compliance Design**: [docs/superpowers/specs/2026-08-02-mcp-2026-07-28-spec-update.md](docs/superpowers/specs/2026-08-02-mcp-2026-07-28-spec-update.md)

---

## ✨ Features

- **2026-07-28 MCP Specification Compliant**: Mandatory `server/discover` RPC, stateless `_meta` parsing, `"resultType": "complete"`, `ttlMs` / `cacheScope`, Streamable HTTP headers (`Mcp-Method`, `Mcp-Name`), and deterministic tool sorting.
- **Multi-Agent & Parallel Collaborative Architecture**: Modular auto-registering registries (`src/tools/index.js`, `src/resources/index.js`, `src/prompts/index.js`) allowing multiple developers or AI agents to work concurrently without Git merge conflicts.
- **Dual Transport Modes**: Supports local desktop tools via Stdio (`npm start`) and remote network agents via Streamable HTTP/SSE (`npm run start:http`) at `http://localhost:3000/sse`.
- **Stateless Authentication**: Dual-mode API Key (`X-API-Key`) and Bearer JWT verification (`Authorization: Bearer <TOKEN>`).
- **Dynamic Postman Collection Export**: Auto-generated Postman Collection v2.1.0 available live at `GET /postman.json`.
- **Rich Searching**: MongoDB text search (score weighted), tag filtering, category breakdown, recency sorting, and Atlas Vector Search readiness.
- **Comprehensive Testing**: **72 unit & integration tests passing** across 17 test suites (`vitest` + `mongodb-memory-server`).

---

## 🛠️ Tech Stack

- **Runtime**: Node.js 20+ LTS (ES Modules)
- **MCP SDK**: `@modelcontextprotocol/sdk` (v1.5.0+)
- **Database**: MongoDB 7.0+ (`mongodb` Native Node Driver)
- **Validation**: `zod`
- **Logger**: `winston` (stderr-safe structured JSON logger)
- **Testing**: `vitest` & `mongodb-memory-server`
- **Linting & Formatting**: `eslint` (Flat Config) & `prettier`
- **Containerization**: Multi-stage `Dockerfile` & `docker-compose.yml`

---

## ⚡ Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Start local MongoDB container
docker-compose up -d mongodb

# 4. Run test suite
npm test

# 5. Launch MCP Server (Stdio mode by default)
npm start

# Or launch HTTP Network Mode
npm run start:http
```

---

## 🚀 Client Configuration Quick Reference

### Option 1: Streamable HTTP Mode (Antigravity, Cursor, VS Code, Gemini CLI)

For remote or network AI clients, configure Streamable HTTP pointing to `/messages` using `"type": "streamable-http"`:

```json
{
  "mcpServers": {
    "mongodb-memory": {
      "url": "http://localhost:3000/messages",
      "type": "streamable-http",
      "headers": {
        "X-API-Key": "mcp-memory-api-key"
      }
    }
  }
}
```

> **Note**: Avoid using legacy `"type": "sse"` pointing to `/sse` as Antigravity / Gemini CLI handles Streamable HTTP directly over `POST /messages`.

### Option 2: Stdio Subprocess Mode (Claude Desktop, Local AI Tools)

For local desktop environments, launch the server as an embedded subprocess:

```json
{
  "mcpServers": {
    "mongodb-memory": {
      "command": "node",
      "args": ["/Users/sahil/Projects/mongodb-mcp/src/server.js"],
      "env": {
        "TRANSPORT": "stdio",
        "MONGODB_URI": "mongodb://localhost:27017/agent_memory"
      }
    }
  }
}
```

For Custom Node.js AI Agent scripts, Postman import instructions, and multi-tenant authentication setup, see the [Complete User Guide](docs/USER_GUIDE.md).

---

## 📜 License

MIT © 2026 AI Infrastructure Team
