# Centralized Error Handling & Error Hierarchy

## 1. Custom Error Hierarchy (`src/utils/errors.js`, `src/models/mcpSpecConstants.js`)

All application errors inherit from standard `AppError` or `McpSpecError` base classes with standard JSON-RPC 2.0 error codes:

```
                  +-------------------+
                  |     AppError      |
                  +-------------------+
                    /       |       \
                   /        |        \
    +-----------------+  +-------+  +----------------------+
    | ValidationError |  |  404  |  |   UnauthorizedError  |
    | (Code: -32602)  |  |NotFnd |  |     (Code: 401)      |
    +-----------------+  +-------+  +----------------------+
                            |
                     +---------------+
                     | NotFoundError |
                     | (Code:-32602) |
                     +---------------+
```

```
               +--------------------+
               |   McpSpecError     |
               +--------------------+
                 /        |       \
  +------------------+    |    +------------------------------+
  |HeaderMismatchErr |    |    |UnsupportedProtocolVersionErr |
  |  (Code: -32020)  |    |    |       (Code: -32022)         |
  +------------------+    |    +------------------------------+
              +--------------------------+
              |MissingClientCapabilityErr|
              |     (Code: -32021)       |
              +--------------------------+
```

---

## 2. MCP Spec 2026-07-28 Renumbered Error Codes

| Error Class | JSON-RPC Code | HTTP Status | Description |
|---|---|---|---|
| `ValidationError` | `-32602` | `400` | Zod schema parsing failure or invalid parameters |
| `NotFoundError` | `-32602` | `404` | Memory ObjectId or project record not found |
| `HeaderMismatchError` | `-32020` | `400` | Request header `Mcp-Method` does not match JSON-RPC body method |
| `MissingClientCapabilityError` | `-32021` | `400` | Client requested capability not supported by server |
| `UnsupportedProtocolVersionError` | `-32022` | `400` | Client protocol version is unsupported |
| `UnauthorizedError` | `401` | `401` | Missing or invalid API key / JWT token |

---

## 3. Express Centralized Error Middleware (`src/transports/httpServer.js`)

```javascript
// Catch-all error handler in httpServer.js
app.use((err, req, res, next) => {
  logger.error("Unhandled HTTP error:", { error: err.message, stack: err.stack });

  const statusCode = err.statusCode || 500;
  const jsonRpcCode = err.code || -32603; // Internal error default

  res.status(statusCode).json({
    jsonrpc: "2.0",
    id: req.body?.id || null,
    error: {
      code: jsonRpcCode,
      message: err.message || "Internal server error"
    }
  });
});
```
