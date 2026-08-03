# Security, Authentication & Isolation Architecture

## 1. Authentication & Scope Isolation

The **MongoDB Memory MCP Server** implements a dual-mode stateless security model to protect project memory data against unauthorized access, tenant data bleeding, and NoSQL injection attacks.

```
 +-------------------------------------------------------------------+
 |                   Incoming Request Headers                        |
 |    X-API-Key: mcp_key_proj_*  OR  Authorization: Bearer <token>   |
 +-------------------------------------------------------------------+
                                   |
                                   v
 +-------------------------------------------------------------------+
 |                      authMiddleware.js                            |
 +-------------------------------------------------------------------+
          |                                            |
   [Master Key]                                [Project API Key]
          |                                            |
          v                                            v
 { role: "admin" }                        { type: "project_api_key",
 (Access to all endpoints)                  projectId: "TodoNative" }
                                                       |
                                                       v
                                          [Scope Isolation Enforced]
                                          Memory queries restricted
                                          strictly to req.auth.projectId
```

---

## 2. Dynamic Project API Keys vs Master Key

1. **Master Admin API Key (`ADMIN_API_KEY` / `API_KEY`)**:
   - Used by system administrators and platform deployment tools.
   - Authorizes requests to `/api/projects/*`, `/api/developers/*`, `/api/keys/*`, `/api/tokens/*`.

2. **Project-Bound API Keys (`mcp_key_proj_{projectId}_{hex}`)**:
   - Generated dynamically via `POST /api/keys/generate` and persisted in MongoDB `api_keys` collection.
   - When present in `X-API-Key` or `Authorization: Bearer <key>`, `authMiddleware` queries MongoDB, updates `lastUsedAt`, and binds `req.auth = { projectId, developerId, permissions }`.
   - **Isolation Enforcement**: The server restricts memory queries strictly to `req.auth.projectId`, preventing tenant data leaks.

---

## 3. NoSQL Injection & Prompt Injection Protections

1. **NoSQL Injection Defense**:
   - All client input fields (`projectId`, `query`, `tags`, `type`) are strictly validated and parsed using Zod schemas (`memorySchema.js`, `projectSchema.js`).
   - Query filters wrap strings in escaped regexes (`buildProjectIdFilter`) or string literals, preventing operator injection (`{ $gt: "" }`).

2. **Prompt Injection Defense**:
   - Content strings stored in memory documents are treated as untrusted text payloads and rendered in standard Markdown blocks.
   - `mcpMetaMiddleware` validates `_meta` fields without executing arbitrary scripts.

3. **Stderr Output Sanitization**:
   - Standard stdout is strictly preserved for Stdio transport RPC frames. All Winston logs pass through `process.stderr` to prevent protocol stream corruption.
