# Stateless Authentication & HTTP/SSE Transport Specification

## Production-Ready MongoDB Memory MCP Server

**Date:** 2026-08-02  
**Status:** Approved  
**Author:** AI Infrastructure & MCP Architecture Team

---

## 1. Overview & Goal

The goal of this update is to extend the **MongoDB Memory MCP Server** to support **Stateless HTTP/SSE Transport** with **Dual-Mode Authentication (API Key + JWT)** alongside the existing local Stdio transport.

This allows the server to run as a remote, horizontally-scalable, stateless network microservice (e.g., listening at `http://localhost:3000/sse` and `/messages`), protected by robust authentication headers (`Authorization: Bearer <token>` or `X-API-Key`).

---

## 2. System Architecture & Dual Transport Setup

```mermaid
graph TD
    subgraph Clients
        CLI["Local MCP Client<br/>(Claude Desktop / Cursor CLI)"]
        RemoteClient["Remote Network Agent<br/>(HTTP / SSE Client)"]
    end

    subgraph Transport Router
        StdioT["Stdio Transport<br/>(stdin / stdout)"]
        ExpressHTTP["Express HTTP Server<br/>(http://localhost:3000)"]
    end

    subgraph Auth & Context Layer
        AuthMW["Stateless Auth Middleware<br/>(API Key / JWT verification)"]
        ReqCtx["Request Context Manager<br/>(Injects tenantId & auth credentials)"]
    end

    subgraph MCP Engine
        SDK["McpServer Instance<br/>(@modelcontextprotocol/sdk)"]
        Tools["Modular Tools"]
        Resources["Dynamic Resources"]
        Prompts["Prompt Templates"]
    end

    subgraph Storage
        Service["MemoryService"]
        Mongo[("MongoDB 7.0")]
    end

    CLI <-->|JSON-RPC via Stdio| StdioT
    RemoteClient <-->|HTTP GET /sse & POST /messages<br/>Header: Authorization / X-API-Key| ExpressHTTP

    ExpressHTTP --> AuthMW
    AuthMW --> ReqCtx
    ReqCtx --> SDK
    StdioT --> SDK

    SDK --> Tools
    SDK --> Resources
    SDK --> Prompts

    Tools --> Service
    Resources --> Service
    Prompts --> Service
    Service --> Mongo
```

---

## 3. Endpoints & Authentication Middleware

### Endpoints

1. `GET /sse`: Server-Sent Events stream endpoint for MCP JSON-RPC protocol messages. (Protected by Auth)
2. `POST /messages`: Endpoint for client RPC payload messages. (Protected by Auth)
3. `GET /health`: Public healthcheck endpoint returning `{ status: "ok", uptime: ..., database: "connected" }`.

### Authentication Middleware (`src/middleware/authMiddleware.js`)

- **API Key Verification**: Checks `X-API-Key` or `Authorization: Bearer <API_KEY>` against `config.API_KEY`.
- **JWT Verification**: Verifies `Authorization: Bearer <JWT>` using `jsonwebtoken` library against `config.JWT_SECRET`. Extracts `tenantId`, `userId`, and `roles` into `req.auth`.
- **Stateless Operation**: No session state stored on the server; every HTTP request is authenticated independently.

---

## 4. Configuration Additions (`src/config/index.js`)

```ini
# Environment settings
TRANSPORT=http               # "stdio" or "http"
PORT=3000                    # HTTP server listening port
ENABLE_AUTH=true             # Toggle auth middleware
API_KEY=mcp_secret_key_prod  # Static secret key for API key auth
JWT_SECRET=super_secret_jwt_key_32_chars  # Secret key for signing/verifying JWTs
```

---

## 5. File Additions & Modularity Plan

```
mongo-memory-mcp/
├── src/
│   ├── config/index.js           # Extended with TRANSPORT, PORT, API_KEY, JWT_SECRET
│   ├── middleware/
│   │   └── authMiddleware.js     # Stateless Dual-Mode Auth Middleware
│   ├── transports/
│   │   └── httpServer.js         # Express + SSEServerTransport handler
│   └── server.js                 # Bootstraps Stdio or HTTP server based on config
├── tests/
│   ├── unit/
│   │   └── authMiddleware.test.js # Unit tests for API key & JWT verification
│   └── integration/
│       └── httpServer.test.js     # Integration tests for HTTP /sse & /messages endpoints
└── docs/
    └── TUTORIAL.md               # Updated tutorial chapters on HTTP/SSE & Security
```
