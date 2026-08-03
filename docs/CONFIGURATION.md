# Environment Configuration Reference

## 1. Environment Variables (`.env`)

| Variable Name | Required | Default Value | Description |
|---|---|---|---|
| `NODE_ENV` | No | `development` | Environment mode (`development`, `production`, `test`) |
| `TRANSPORT` | No | `stdio` | MCP Transport mode (`stdio` or `http`) |
| `PORT` | No | `3000` | Port for Express HTTP server when `TRANSPORT=http` |
| `MONGODB_URI` | No | `mongodb://localhost:27017/agent_memory` | MongoDB connection string URI |
| `LOG_LEVEL` | No | `info` | Winston logging level (`error`, `warn`, `info`, `debug`) |
| `ENABLE_AUTH` | No | `false` | Enable/disable authentication middleware |
| `API_KEY` | No | `mcp-memory-api-key` | Static Master/Admin API key for authorization |
| `JWT_SECRET` | No | `dev_secret_jwt_key_32_characters_min` | Secret key for signing and verifying JWT tokens |

---

## 2. Configuration Validation (`src/config/index.js`)

All environment variables are validated on server startup using Zod:

```javascript
const configSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  TRANSPORT: z.enum(["stdio", "http"]).default("stdio"),
  PORT: z.coerce.number().default(3000),
  MONGODB_URI: z.string().default("mongodb://localhost:27017/agent_memory"),
  LOG_LEVEL: z.enum(["error", "warn", "info", "http", "verbose", "debug", "silly"]).default("info"),
  ENABLE_AUTH: z.preprocess((val) => val === "true" || val === true, z.boolean().default(false)),
  API_KEY: z.string().optional().default("mcp_secret_key_dev"),
  JWT_SECRET: z.string().optional().default("dev_secret_jwt_key_32_characters_min")
});
```

---

## 3. IDE Workspace Configuration Files

### `.mcp.json` / `.cursor/mcp.json` / `.vscode/mcp.json`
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
