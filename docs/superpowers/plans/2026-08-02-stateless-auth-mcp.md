# Stateless Authentication & HTTP/SSE Transport Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement stateless dual-mode authentication (API Key + JWT) and HTTP/SSE network transport (`SSEServerTransport` on `/sse` and `/messages`) in the MongoDB Memory MCP Server.

**Architecture:** Dual transport router allowing local Stdio operation (`TRANSPORT=stdio`) or Express-based HTTP/SSE network operation (`TRANSPORT=http`) with stateless authentication middleware parsing `Authorization: Bearer <token>` or `X-API-Key` headers.

**Tech Stack:** Express, jsonwebtoken, cors, `@modelcontextprotocol/sdk/server/sse.js`, Zod, Vitest.

## Global Constraints

- Node.js ES Modules (`"type": "module"`)
- Zero server-side session state for HTTP requests
- Dual Auth mode: API Key (`config.API_KEY`) and signed JWT (`config.JWT_SECRET`)
- Full test coverage for auth headers, invalid tokens, and HTTP endpoint responses

---

### Task 1: Add Dependencies & Update Config Schema

**Files:**

- Modify: `package.json`
- Modify: `.env.example`
- Modify: `src/config/index.js`
- Test: `tests/unit/config.test.js`

- [ ] **Step 1: Add express, jsonwebtoken, cors dependencies**

Run: `npm install express jsonwebtoken cors`
Expected: Dependencies added to `package.json`.

- [ ] **Step 2: Update config schema in `src/config/index.js` and `.env.example`**

Update `.env.example`:

```ini
NODE_ENV=development
TRANSPORT=stdio
PORT=3000
MONGODB_URI=mongodb://localhost:27017/agent_memory
LOG_LEVEL=info
ENABLE_AUTH=true
API_KEY=mcp_secret_key_prod
JWT_SECRET=super_secret_jwt_key_32_chars
```

Update `src/config/index.js`:

```js
const configSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  TRANSPORT: z.enum(["stdio", "http"]).default("stdio"),
  PORT: z.coerce.number().default(3000),
  MONGODB_URI: z.string().default("mongodb://localhost:27017/agent_memory"),
  LOG_LEVEL: z
    .enum(["error", "warn", "info", "http", "verbose", "debug", "silly"])
    .default("info"),
  ENABLE_AUTH: z.preprocess(
    (val) => val === "true" || val === true,
    z.boolean().default(false)
  ),
  API_KEY: z.string().optional().default("mcp_secret_key_dev"),
  JWT_SECRET: z
    .string()
    .optional()
    .default("dev_secret_jwt_key_32_characters_min")
});
```

- [ ] **Step 3: Update config unit tests in `tests/unit/config.test.js`**

Run: `npx vitest run tests/unit/config.test.js`
Expected: PASS

- [ ] **Step 4: Commit Task 1**

```bash
git add package.json package-lock.json .env.example src/config/index.js tests/unit/config.test.js
git commit -m "feat: add Express, jsonwebtoken dependencies and extend config for HTTP auth"
```

---

### Task 2: Implement Stateless Dual-Mode Auth Middleware

**Files:**

- Create: `src/middleware/authMiddleware.js`
- Create: `tests/unit/authMiddleware.test.js`

- [ ] **Step 1: Write unit tests for authMiddleware in `tests/unit/authMiddleware.test.js`**

```js
import { describe, it, expect } from "vitest";
import jwt from "jsonwebtoken";
import { createAuthMiddleware } from "../../src/middleware/authMiddleware.js";

describe("Stateless Auth Middleware", () => {
  const secret = "test_jwt_secret_32_characters_min";
  const apiKey = "test_api_key";
  const middleware = createAuthMiddleware({
    apiKey,
    jwtSecret: secret,
    enabled: true
  });

  it("should allow request with valid API Key header", () => {
    let nextCalled = false;
    const req = { headers: { "x-api-key": apiKey } };
    const res = { status: () => res, json: () => res };
    middleware(req, res, () => {
      nextCalled = true;
    });
    expect(nextCalled).toBe(true);
    expect(req.auth.type).toBe("api_key");
  });

  it("should allow request with valid Bearer JWT", () => {
    const token = jwt.sign({ userId: "user-1", tenantId: "tenant-a" }, secret);
    let nextCalled = false;
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = { status: () => res, json: () => res };
    middleware(req, res, () => {
      nextCalled = true;
    });
    expect(nextCalled).toBe(true);
    expect(req.auth.userId).toBe("user-1");
  });

  it("should reject request with missing credentials", () => {
    let statusCode = 0;
    const req = { headers: {} };
    const res = {
      status: (code) => {
        statusCode = code;
        return res;
      },
      json: () => res
    };
    middleware(req, res, () => {});
    expect(statusCode).toBe(401);
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/authMiddleware.test.js`
Expected: FAIL

- [ ] **Step 3: Implement `src/middleware/authMiddleware.js`**

```js
import jwt from "jsonwebtoken";

export function createAuthMiddleware({ apiKey, jwtSecret, enabled = true }) {
  return (req, res, next) => {
    if (!enabled) {
      req.auth = { type: "anonymous" };
      return next();
    }

    const authHeader = req.headers["authorization"] || "";
    const customApiKey = req.headers["x-api-key"] || "";

    // 1. Validate API Key
    if (
      customApiKey === apiKey ||
      (authHeader.startsWith("Bearer ") && authHeader.slice(7) === apiKey)
    ) {
      req.auth = { type: "api_key", role: "admin" };
      return next();
    }

    // 2. Validate Bearer JWT Token
    if (authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      try {
        const decoded = jwt.verify(token, jwtSecret);
        req.auth = decoded;
        return next();
      } catch (err) {
        return res.status(403).json({
          error: "Forbidden: Invalid or expired token",
          message: err.message
        });
      }
    }

    // 3. No valid credentials provided
    return res.status(401).json({
      error: "Unauthorized",
      message:
        "Missing authentication credentials. Provide 'Authorization: Bearer <token>' or 'X-API-Key' header."
    });
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/authMiddleware.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 2**

```bash
git add src/middleware/authMiddleware.js tests/unit/authMiddleware.test.js
git commit -m "feat: implement stateless dual-mode authentication middleware"
```

---

### Task 3: Express HTTP Server & SSEServerTransport Handler

**Files:**

- Create: `src/transports/httpServer.js`
- Test: `tests/integration/httpServer.test.js`

- [ ] **Step 1: Write integration test for HTTP server in `tests/integration/httpServer.test.js`**

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createHttpServer } from "../../src/transports/httpServer.js";

describe("HTTP/SSE Transport Server", () => {
  let mongod;
  let serverInstance;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    const service = new MemoryService();
    const mcpServer = new McpServer({ name: "test-mcp", version: "1.0.0" });
    const app = createHttpServer({ mcpServer, service, enableAuth: false });
    serverInstance = app.listen(0);
  });

  afterAll(async () => {
    if (serverInstance) serverInstance.close();
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should respond HTTP 200 on /health endpoint", async () => {
    const address = serverInstance.address();
    const res = await fetch(`http://localhost:${address.port}/health`);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.status).toBe("ok");
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/integration/httpServer.test.js`
Expected: FAIL

- [ ] **Step 3: Implement `src/transports/httpServer.js`**

```js
import express from "express";
import cors from "cors";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { createAuthMiddleware } from "../middleware/authMiddleware.js";
import { logger } from "../utils/logger.js";

export function createHttpServer({
  mcpServer,
  service,
  apiKey,
  jwtSecret,
  enableAuth = true
}) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const authMiddleware = createAuthMiddleware({
    apiKey,
    jwtSecret,
    enabled: enableAuth
  });

  // Map of active SSE sessions
  const sseTransports = new Map();

  // Health check endpoint
  app.get("/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      service: "mongodb-memory-mcp"
    });
  });

  // GET /sse endpoint establishing Server-Sent Events stream
  app.get("/sse", authMiddleware, async (req, res) => {
    logger.info("New SSE client connection established", { auth: req.auth });
    const transport = new SSEServerTransport("/messages", res);
    sseTransports.set(transport.sessionId, transport);

    transport.onclose = () => {
      logger.info("SSE client disconnected", {
        sessionId: transport.sessionId
      });
      sseTransports.delete(transport.sessionId);
    };

    await mcpServer.connect(transport);
  });

  // POST /messages endpoint receiving client JSON-RPC messages
  app.post("/messages", authMiddleware, async (req, res) => {
    const sessionId = req.query.sessionId;
    const transport = sseTransports.get(sessionId);
    if (!transport) {
      return res.status(404).json({ error: "Session not found or closed" });
    }
    await transport.handlePostMessage(req, res);
  });

  return app;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/integration/httpServer.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 3**

```bash
git add src/transports/httpServer.js tests/integration/httpServer.test.js
git commit -m "feat: implement Express HTTP server with SSEServerTransport and health endpoint"
```

---

### Task 4: Dual Transport Startup Integration in `src/server.js`

**Files:**

- Modify: `src/server.js`

- [ ] **Step 1: Update `src/server.js` to support both Stdio and HTTP based on `config.TRANSPORT`**

Update `src/server.js`:

```js
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { config } from "./config/index.js";
import {
  connectDatabase,
  createIndexes,
  closeDatabase
} from "./database/index.js";
import { MemoryService } from "./services/memoryService.js";
import { registerTools } from "./tools/index.js";
import { registerResources } from "./resources/index.js";
import { registerPrompts } from "./prompts/index.js";
import { createHttpServer } from "./transports/httpServer.js";
import { logger } from "./utils/logger.js";

export async function createServer() {
  await connectDatabase(config.MONGODB_URI);
  await createIndexes();

  const service = new MemoryService();
  const server = new McpServer({
    name: "mongodb-memory-mcp",
    version: "1.0.0"
  });

  registerTools(server, service);
  registerResources(server, service);
  registerPrompts(server, service);

  return { server, service };
}

export async function startServer() {
  logger.info("Initializing MongoDB Memory MCP Server...", {
    transport: config.TRANSPORT
  });
  const { server, service } = await createServer();

  if (config.TRANSPORT === "http") {
    const app = createHttpServer({
      mcpServer: server,
      service,
      apiKey: config.API_KEY,
      jwtSecret: config.JWT_SECRET,
      enableAuth: config.ENABLE_AUTH
    });
    const httpServer = app.listen(config.PORT, () => {
      logger.info(
        `MongoDB Memory MCP Server listening on http://localhost:${config.PORT}/sse (Auth: ${config.ENABLE_AUTH})`
      );
    });

    const shutdown = async () => {
      logger.info("Shutting down HTTP server...");
      httpServer.close();
      await closeDatabase();
      process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } else {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    logger.info("MongoDB Memory MCP Server listening via Stdio transport");

    const shutdown = async () => {
      logger.info("Shutting down Stdio server...");
      await server.close();
      await closeDatabase();
      process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  }
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  startServer().catch((err) => {
    logger.error("Fatal error starting server", {
      error: err.message,
      stack: err.stack
    });
    process.exit(1);
  });
}
```

- [ ] **Step 2: Add `"start:http": "TRANSPORT=http node src/server.js"` script to `package.json`**

- [ ] **Step 3: Commit Task 4**

```bash
git add src/server.js package.json
git commit -m "feat: integrate dual transport selection for Stdio and HTTP SSE"
```

---

### Task 5: Master Tutorial Documentation Update

**Files:**

- Modify: `docs/TUTORIAL.md`

- [ ] **Step 1: Update `docs/TUTORIAL.md` with Stateless HTTP/SSE Transport & Auth chapter**

- [ ] **Step 2: Commit Task 5**

```bash
git add docs/TUTORIAL.md
git commit -m "docs: update tutorial masterclass with stateless HTTP/SSE transport and dual authentication"
```

---

### Task 6: Final Verification

- [ ] **Step 1: Run full test suite and linters**

Run: `npm run lint && npm test`
Expected: 0 lint errors, all unit and integration tests passing cleanly.
