# System Architecture: MongoDB Memory MCP Server

## 1. Architectural Style

The **MongoDB Memory MCP Server** follows a **Clean Layered Modular Monolith Architecture** with decoupled protocol endpoints.

```
 +-----------------------------------------------------------------------+
 |                     AI CLIENT LAYER                                   |
 |    (Claude Desktop, Cursor, Antigravity, Gemini CLI, Custom Agents)   |
 +-----------------------------------------------------------------------+
                                     |
                [Stdio JSON-RPC]     |     [Streamable HTTP / SSE]
                                     v
 +-----------------------------------------------------------------------+
 |                    TRANSPORT & ROUTING LAYER                          |
 |   StdioServerTransport          createHttpServer (Express / SSE)      |
 +-----------------------------------------------------------------------+
                                     |
                                     v
 +-----------------------------------------------------------------------+
 |                   MIDDLEWARE & PROTOCOL LAYER                         |
 |   authMiddleware (API Key / JWT)      mcpMetaMiddleware (_meta parser)  |
 +-----------------------------------------------------------------------+
                                     |
                                     v
 +-----------------------------------------------------------------------+
 |                    MCP CAPABILITY REGISTRIES                          |
 |   tools/index.js (15 Tools) | resources/index.js | prompts/index.js  |
 +-----------------------------------------------------------------------+
                                     |
                                     v
 +-----------------------------------------------------------------------+
 |                         SERVICE LAYER                                 |
 |   MemoryService                         DeveloperService              |
 +-----------------------------------------------------------------------+
                                     |
                                     v
 +-----------------------------------------------------------------------+
 |                       REPOSITORY LAYER                                |
 |   MemoryRepository    ProjectRepository   DeveloperRepository  KeyRepo|
 +-----------------------------------------------------------------------+
                                     |
                                     v
 +-----------------------------------------------------------------------+
 |                       PERSISTENCE LAYER                               |
 |                  MongoDB 7.0 Database Cluster                         |
 +-----------------------------------------------------------------------+
```

---

## 2. Layer Responsibilities & Dependency Flow

1. **Transport Layer (`src/transports/`, `src/server.js`)**:
   - Manages communication protocol lifecycles (`StdioServerTransport` vs `SSEServerTransport`).
   - Delegates incoming RPC messages (`POST /messages`) and SSE client streams (`GET /sse`).

2. **Middleware & Protocol Layer (`src/middleware/`)**:
   - `authMiddleware`: Dynamically authenticates Master Admin API keys or queries MongoDB `api_keys` for project-bound keys (`mcp_key_proj_*`), binding `req.auth.projectId`.
   - `mcpMetaMiddleware`: Parses client `_meta` fields (`io.modelcontextprotocol/protocolVersion`).

3. **Capability Registries (`src/tools/`, `src/resources/`, `src/prompts/`)**:
   - Decoupled functional modules registering Zod schemas and handlers into `McpServer`.

4. **Service Layer (`src/services/`)**:
   - Encapsulates business logic, search scoring, data validation, and project context summarization.

5. **Repository Layer (`src/repositories/`)**:
   - Pure data access layer executing MongoDB operations (`insertOne`, `findOneAndUpdate`, text search `$text`, vector search `$vectorSearch`).

---

## 3. Request Lifecycle Diagram

```mermaid
sequenceDiagram
    autonumber
    actor AI as AI Client / Agent
    participant HTTP as Express Server (httpServer.js)
    participant Auth as authMiddleware
    participant MCP as McpServer Engine
    participant Service as MemoryService
    participant Repo as MemoryRepository
    participant DB as MongoDB 7.0

    AI->>HTTP: POST /messages (Mcp-Method: tools/call, X-API-Key)
    HTTP->>Auth: Validate X-API-Key
    Auth->>DB: Query api_keys collection
    DB-->>Auth: Return key metadata (projectId: "TodoNative")
    Auth-->>HTTP: Attach req.auth & req.auth.projectId
    HTTP->>MCP: Route JSON-RPC payload
    MCP->>Service: Execute get_project_context({ projectId: "TodoNative" })
    Service->>Repo: findRecent("TodoNative") & countDocuments()
    Repo->>DB: Execute regex query { projectId: /^TodoNative$/i, isDeleted: false }
    DB-->>Repo: Return memory documents
    Repo-->>Service: Formatted items
    Service-->>MCP: Structured project context summary
    MCP-->>HTTP: Formatted JSON-RPC 2.0 Response (resultType: "complete")
    HTTP-->>AI: HTTP 200 OK + JSON-RPC Body
```

---

## 4. Key Architectural Decisions

- **Dependency Inversion**: High-level services depend on abstract repository interfaces, enabling Vitest unit testing via `mongodb-memory-server` without external side effects.
- **Stderr Logging Isolation**: All logger output is strictly written to `process.stderr` to prevent stdout corruption in Stdio transport mode.
- **Streamable HTTP Stream Handling**: Express JSON parser body is explicitly passed to `transport.handlePostMessage(req, res, req.body)` to avoid stream consumption errors.
