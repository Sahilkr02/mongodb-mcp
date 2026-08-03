# Comprehensive Testing & Verification Strategy

## 1. Test Architecture Summary

- **Test Runner**: Vitest 3.0.4 (`npx vitest`)
- **In-Memory Database**: `mongodb-memory-server` 10.1.3 (Zero external Mongo dependency needed for tests)
- **Total Test Files**: `21 test suites`
- **Total Passing Tests**: **`99 / 99 passing tests`**

---

## 2. Test Execution Commands

```bash
# Run full Vitest test suite once
npm test

# Run Vitest in watch mode
npx vitest

# Run unit tests only
npx vitest run tests/unit/

# Run integration tests only
npx vitest run tests/integration/

# Run ESLint check
npm run lint

# Run Prettier check
npm run format:check
```

---

## 3. Test File Coverage Matrix

| Test File | Category | Purpose / Features Verified |
|---|---|---|
| `tests/unit/authMiddleware.test.js` | Unit | API Key, JWT token verification, dynamic DB lookup |
| `tests/unit/config.test.js` | Unit | Zod environment variable parsing & fallbacks |
| `tests/unit/database.test.js` | Unit | Connection pool initialization & index creation |
| `tests/unit/developerService.test.js` | Unit | Developer registration & key generation service logic |
| `tests/unit/discoverHandler.test.js` | Unit | `server/discover` mandatory RPC output format |
| `tests/unit/managementRepositories.test.js` | Unit | Projects, Developers, and API Keys Mongo repositories |
| `tests/unit/managementSchemas.test.js` | Unit | Zod schema validation for REST payloads |
| `tests/unit/mcpMetaMiddleware.test.js` | Unit | Client `_meta` field parsing |
| `tests/unit/mcpResultFormat.test.js` | Unit | Deterministic tool sorting, `resultType: "complete"` |
| `tests/unit/mcpSpecConstants.test.js` | Unit | 2026-07-28 error codes & error class hierarchy |
| `tests/unit/postmanGenerator.test.js` | Unit | Postman collection v2.1.0 JSON generator |
| `tests/unit/prompts.test.js` | Unit | AI Prompt templates registration & handler outputs |
| `tests/unit/repository.test.js` | Unit | MemoryRepository CRUD & case-insensitive regex filtering |
| `tests/unit/resources.test.js` | Unit | Dynamic resources (`memory://`) registration |
| `tests/unit/schemas.test.js` | Unit | Memory creation Zod schemas |
| `tests/unit/service.test.js` | Unit | MemoryService search scoring & project context logic |
| `tests/unit/tools.test.js` | Unit | All 15 MCP tool handlers registered on McpServer |
| `tests/integration/developerApi.test.js` | Integration | End-to-end REST API workflows for developer onboarding |
| `tests/integration/httpServer.test.js` | Integration | Express HTTP server `/health` and `/sse` streams |
| `tests/integration/server.test.js` | Integration | Stdio and HTTP transport server entrypoint lifecycle |
| `tests/integration/streamableHttp.test.js` | Integration | Streamable HTTP headers (`Mcp-Method`) and POST RPCs |
