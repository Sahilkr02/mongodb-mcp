# MongoDB Memory MCP Server — Complete User & Integration Guide

Welcome to the definitive guide for setting up, connecting, and operating the **Production-Ready MongoDB Memory Model Context Protocol (MCP) Server**.

This guide covers everything you need to know: configuring clients (Claude Desktop, Cursor, VS Code, or custom AI Agents), managing multi-tenant users and projects, authenticating via API Keys/JWTs, importing Postman collections, and deploying in production using Docker.

---

## Table of Contents

1. [System Overview & Architecture](#1-system-overview--architecture)
2. [Prerequisites & Quickstart](#2-prerequisites--quickstart)
3. [Environment Configuration (`.env`)](#3-environment-configuration-env)
4. [Connecting MCP Clients](#4-connecting-mcp-clients)
   - [Claude Desktop](#a-claude-desktop)
   - [Cursor IDE](#b-cursor-ide)
   - [VS Code](#c-vs-code)
   - [Custom Node.js AI Agent Client](#d-custom-nodejs-ai-agent-client)
5. [Project Creation & Developer Onboarding REST APIs](#5-project-creation--developer-onboarding-rest-apis)
   - [1. Create Project (`POST /api/projects/create`)](#1-create-project-post-apiprojectscreate)
   - [2. List Projects (`GET /api/projects`)](#2-list-projects-get-apiprojects)
   - [3. Register Developer (`POST /api/developers/register`)](#3-register-developer-post-apidevelopersregister)
   - [4. Generate Project-Bound API Key (`POST /api/keys/generate`)](#4-generate-project-bound-api-key-post-apikeysgenerate)
   - [5. Generate Project JWT Token (`POST /api/tokens/generate`)](#5-generate-project-jwt-token-post-apitokensgenerate)
   - [6. Revoke API Key (`POST /api/keys/revoke`)](#6-revoke-api-key-post-apikeysrevoke)
6. [User, Project & Memory Management Workflow](#6-user-project--memory-management-workflow)
   - [Memory Categories](#memory-categories)
   - [Creating Memories (Tools & Shortcuts)](#creating-memories-tools--shortcuts)
   - [Searching & Retrieving Memories](#searching--retrieving-memories)
   - [Dynamic Resources (`memory://`)](#dynamic-resources-memory)
   - [Reusable Prompt Templates](#reusable-prompt-templates)
7. [Stateless Authentication (API Key & JWT)](#7-stateless-authentication-api-key--jwt)
8. [HTTP Network Mode & Postman Integration](#8-http-network-mode--postman-integration)
9. [Docker & Container Deployment](#9-docker--container-deployment)
10. [Troubleshooting & FAQs](#10-troubleshooting--faqs)

---

## 1. System Overview & Architecture

The **MongoDB Memory MCP Server** provides long-term persistent memory for AI Agents. It implements the **2026-07-28 Model Context Protocol Specification**, allowing agents to store context, architectural decisions, software requirements, known bugs, developer notes, and reusable prompts across sessions.

### Dual Transport Modes

```mermaid
graph TD
    subgraph Clients
        Claude["Claude Desktop"]
        Cursor["Cursor IDE"]
        CustomAgent["Remote AI Agent / Web Client"]
    end

    subgraph MCP Transports
        Stdio["Stdio Transport<br/>(stdin / stdout)"]
        HTTP["Streamable HTTP / SSE Server<br/>(http://localhost:3000)"]
    end

    subgraph Core Engine
        Auth["Stateless Auth Middleware<br/>(API Key / JWT)"]
        Server["McpServer Engine"]
        Service["MemoryService"]
        DB[("MongoDB 7.0")]
    end

    Claude <-->|Stdio| Stdio
    Cursor <-->|Stdio| Stdio
    CustomAgent <-->|HTTP / SSE| HTTP

    HTTP --> Auth
    Auth --> Server
    Stdio --> Server
    Server --> Service
    Service --> DB
```

- **Stdio Transport**: Used for local desktop tools (Claude Desktop, Cursor CLI) communicating over process streams (`stdin`/`stdout`).
- **HTTP/SSE Transport**: Used for remote network services listening at `http://localhost:3000/sse` and `/messages` protected by stateless Authentication (`X-API-Key` or `Authorization: Bearer <JWT>`).

---

## 2. Prerequisites & Quickstart

### Requirements

- **Node.js**: v20.0.0 or higher
- **MongoDB**: v7.0 or higher running locally (port `27017`) or a MongoDB Atlas URI.
- **Git** & **npm**

### Quick Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-username/mongodb-memory-mcp.git
cd mongodb-memory-mcp

# 2. Install dependencies
npm install

# 3. Copy environment template
cp .env.example .env

# 4. Start local MongoDB (via Docker Compose)
docker-compose up -d mongodb

# 5. Run local test suite to verify installation
npm test

# 6. Start the server (Stdio mode by default)
npm start
```

---

## 3. Environment Configuration (`.env`)

Configure your server settings in the `.env` file at the root of the project:

```ini
# Environment Mode: "development", "production", or "test"
NODE_ENV=development

# Transport Mode: "stdio" (local CLI) or "http" (network microservice)
TRANSPORT=stdio

# HTTP Server Port (only used when TRANSPORT=http)
PORT=3000

# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/agent_memory

# Logger Output Level: "error", "warn", "info", "debug"
LOG_LEVEL=info

# Stateless Authentication Settings
ENABLE_AUTH=true
API_KEY=mcp_secret_key_prod_9921
JWT_SECRET=super_secret_jwt_signing_key_32_chars_minimum
```

---

## 4. Connecting MCP Clients

### A. Claude Desktop

1. Open or create your Claude Desktop configuration file:
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

2. Add the `mongodb-memory` server configuration:

```json
{
  "mcpServers": {
    "mongodb-memory": {
      "command": "node",
      "args": ["/Users/sahil/Projects/mongodb-mcp/src/server.js"],
      "env": {
        "MONGODB_URI": "mongodb://localhost:27017/agent_memory",
        "LOG_LEVEL": "info"
      }
    }
  }
}
```

3. Restart Claude Desktop. You will see the **MongoDB Memory** hammer icon listing all 15 tools!

---

### B. Cursor IDE

1. Open Cursor Settings -> **Features** -> **MCP Servers**.
2. Click **+ Add New MCP Server**.
3. Configure the fields:
   - **Name**: `mongodb-memory`
   - **Type**: `command`
   - **Command**: `node /Users/sahil/Projects/mongodb-mcp/src/server.js`

Alternatively, add it to your project's `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "mongodb-memory": {
      "command": "node",
      "args": ["/Users/sahil/Projects/mongodb-mcp/src/server.js"],
      "env": {
        "MONGODB_URI": "mongodb://localhost:27017/agent_memory"
      }
    }
  }
}
```

---

### C. VS Code

If using an MCP extension (e.g. Continue or official MCP extension), add to `mcp.json`:

```json
{
  "inputs": [],
  "servers": {
    "mongodb-memory": {
      "command": "node",
      "args": ["/Users/sahil/Projects/mongodb-mcp/src/server.js"],
      "environment": {
        "MONGODB_URI": "mongodb://localhost:27017/agent_memory"
      }
    }
  }
}
```

---

### D. Custom Node.js AI Agent Client

You can connect custom AI agent scripts using the official `@modelcontextprotocol/sdk`:

```js
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function runAgent() {
  const transport = new StdioClientTransport({
    command: "node",
    args: ["/Users/sahil/Projects/mongodb-mcp/src/server.js"]
  });

  const client = new Client(
    { name: "custom-agent", version: "1.0.0" },
    { capabilities: {} }
  );

  await client.connect(transport);
  console.log("Connected to MongoDB Memory MCP Server!");

  // Call create_memory tool
  const result = await client.callTool({
    name: "create_memory",
    arguments: {
      projectId: "crm-system",
      type: "decision",
      title: "Use Redis for Session Cache",
      content: "Adopted Redis v7 for session caching.",
      tags: ["cache", "redis"]
    }
  });

  console.log("Result:", result);
}

runAgent();
```

---

## 5. Project Creation & Developer Onboarding REST APIs

Administrators can manage projects, register developers at runtime, and issue project-bound API keys/JWT tokens via Master Admin REST APIs (`X-Admin-API-Key: <API_KEY>`).

### 1. Create Project (`POST /api/projects/create`)

Creates a new project profile stored in the `projects` MongoDB collection:

```http
POST /api/projects/create HTTP/1.1
Host: localhost:3000
X-Admin-API-Key: mcp_secret_key_prod_9921
Content-Type: application/json

{
  "projectId": "crm-app",
  "name": "Customer Relationship Management System",
  "description": "Production CRM project storing auth, architecture, and bug memories.",
  "tags": ["production", "crm"]
}
```

### 2. List Projects (`GET /api/projects`)

Returns all active projects:

```http
GET /api/projects HTTP/1.1
Host: localhost:3000
X-Admin-API-Key: mcp_secret_key_prod_9921
```

### 3. Register Developer (`POST /api/developers/register`)

Registers a new developer account stored in `developers` MongoDB collection:

```http
POST /api/developers/register HTTP/1.1
Host: localhost:3000
X-Admin-API-Key: mcp_secret_key_prod_9921
Content-Type: application/json

{
  "name": "Jane Developer",
  "email": "jane@acme.com",
  "company": "Acme Corp",
  "projects": ["crm-app"]
}
```

### 4. Generate Project-Bound API Key (`POST /api/keys/generate`)

Generates a cryptographically secure 64-character API key bound strictly to a `projectId`:

```http
POST /api/keys/generate HTTP/1.1
Host: localhost:3000
X-Admin-API-Key: mcp_secret_key_prod_9921
Content-Type: application/json

{
  "developerId": "dev_acme_001",
  "projectId": "crm-app",
  "name": "Production Key for CRM App"
}
```

### 5. Generate Project JWT Token (`POST /api/tokens/generate`)

Generates a signed JWT token bound to a developer and project ID:

```http
POST /api/tokens/generate HTTP/1.1
Host: localhost:3000
X-Admin-API-Key: mcp_secret_key_prod_9921
Content-Type: application/json

{
  "developerId": "dev_acme_001",
  "projectId": "crm-app",
  "role": "developer",
  "expiresIn": "30d"
}
```

### 6. Revoke API Key (`POST /api/keys/revoke`)

Instantly revokes an API key:

```http
POST /api/keys/revoke HTTP/1.1
Host: localhost:3000
X-Admin-API-Key: mcp_secret_key_prod_9921
Content-Type: application/json

{
  "keyId": "key_9921a2b3c4d5"
}
```

---

## 6. User, Project & Memory Management Workflow

### Memory Categories (`type`)

All memories belong to a specific `projectId` and fall into one of 8 standardized types:

| Category        | Description                          | Example Usage                       |
| :-------------- | :----------------------------------- | :---------------------------------- |
| `decision`      | Architectural or technical decisions | "Use RSA256 JWT tokens for auth"    |
| `bug`           | Recorded bugs, root causes & fixes   | "Mongo connection pool exhausted"   |
| `requirement`   | Software features or specs           | "Users must verify email on signup" |
| `note`          | General developer or agent notes     | "Database index updated on Sunday"  |
| `architecture`  | System design & diagrams             | "Microservices topology layout"     |
| `documentation` | API documentation & setup guides     | "API Endpoints reference list"      |
| `prompt`        | Reusable AI prompt instructions      | "Code review prompt template"       |
| `api`           | API contracts & schemas              | "User Profile OpenAPI JSON schema"  |

---

### Creating Memories (Tools & Shortcuts)

#### General Tool: `create_memory`

```json
{
  "projectId": "billing-app",
  "type": "decision",
  "title": "Stripe Integration",
  "content": "Use Stripe Webhooks with HMAC SHA256 validation.",
  "tags": ["payments", "stripe", "security"],
  "metadata": { "author": "agent-claude", "priority": "high" }
}
```

#### Shortcut Tools

- `add_note`: Shortcut for logging notes (`projectId`, `title`, `content`, `tags`)
- `add_bug`: Shortcut for logging bugs (`projectId`, `title`, `content`, `tags`)
- `add_decision`: Shortcut for logging architectural decisions (`projectId`, `title`, `content`, `tags`)

---

### Searching & Retrieving Memories

#### 1. Full-Text Search (`search_memory`)

Searches titles, contents, and tags using MongoDB text score weighting (`title`: 10, `tags`: 5, `content`: 1):

```json
{
  "query": "Stripe Webhooks",
  "projectId": "billing-app",
  "limit": 10
}
```

#### 2. Tag Search (`search_by_tag`)

Finds all memories matching one or more tags:

```json
{
  "tags": ["stripe", "security"],
  "projectId": "billing-app"
}
```

#### 3. Recency Search (`recent_memories`)

Returns the most recent memories for a project:

```json
{
  "projectId": "billing-app",
  "limit": 10
}
```

#### 4. Semantic Vector Search (`vector_search_memory`)

Performs cosine vector similarity search on embeddings when configured with MongoDB Atlas Vector Search.

---

### Dynamic Resources (`memory://`)

Inspect memory collections as live readable context URIs in your AI client:

- `memory://project/{projectId}` — Complete project context JSON & summary statistics
- `memory://decision/{projectId}` — List of architectural decisions
- `memory://bugs/{projectId}`
- `memory://requirements/{projectId}`
- `memory://architecture/{projectId}`
- `memory://notes/{projectId}`

---

### Reusable Prompt Templates

Agents can invoke prompt templates dynamically:

1. `architecture-review`: Reviews code against stored project decisions.
2. `code-review`: Audits code against recorded project guidelines.
3. `documentation-generator`: Synthesizes stored notes into Markdown docs.
4. `sprint-summary`: Summarizes recent project activity.
5. `bug-analysis`: Diagnoses root causes using historical bug memories.
6. `requirement-summary`: Formats requirements into actionable user stories.

---

## 7. Stateless Authentication (API Key & JWT)

When running in HTTP network mode (`TRANSPORT=http`), the server enforces stateless authentication.

### Option A: Static API Key Authentication

Pass your configured `API_KEY` via `X-API-Key` or `Authorization: Bearer <API_KEY>` header:

```http
GET /sse HTTP/1.1
Host: localhost:3000
X-API-Key: mcp_secret_key_prod_9921
```

### Option B: Stateless JWT Authentication

Generate a signed JWT token containing user and tenant claims:

```js
import jwt from "jsonwebtoken";

const token = jwt.sign(
  {
    userId: "usr_1024",
    tenantId: "acme-corp",
    projectId: "crm-app",
    role: "developer"
  },
  process.env.JWT_SECRET,
  { expiresIn: "24h" }
);

console.log("Bearer Token:", token);
```

Pass the token in requests:

```http
POST /messages HTTP/1.1
Host: localhost:3000
Authorization: Bearer <YOUR_JWT_TOKEN>
Mcp-Method: tools/call
Mcp-Name: create_memory
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "create_memory",
    "arguments": { "projectId": "crm-app", "type": "note", "title": "Test", "content": "Stateless auth test" }
  }
}
```

---

## 8. HTTP Network Mode & Postman Integration

### Starting HTTP Network Mode

```bash
npm run start:http
```

Output:

```
{"level":"info","message":"MongoDB Memory MCP Server listening on http://localhost:3000/sse (Auth: true)"}
```

### Auto-Generated Postman Collection Endpoint

The server automatically generates a complete, downloadable **Postman Collection v2.1.0** containing all 15 tools, 6 resources, 6 prompts, Project/Developer management APIs, and protocol endpoints:

```bash
# Download Postman Collection
curl -o mcp_collection.json http://localhost:3000/postman.json
```

#### Importing into Postman

1. Open **Postman** -> Click **Import**.
2. Drag and drop `mcp_collection.json`.
3. The collection is pre-configured with:
   - Environment variables (`{{baseUrl}}`, `{{apiKey}}`, `{{projectId}}`).
   - Headers (`Content-Type`, `X-API-Key`, `Mcp-Method`, `Mcp-Name`).
   - Sample JSON-RPC 2.0 request bodies for every tool, resource, and prompt.

---

## 9. Docker & Container Deployment

### Running with Docker Compose

Spin up MongoDB 7.0 and the MCP Server container simultaneously:

```bash
docker-compose up -d --build
```

Verify running containers:

```bash
docker-compose ps
```

Logs & Health Check:

```bash
docker-compose logs -f mcp-server
```

---

## 10. Troubleshooting & FAQs

### Q1: `HeaderMismatchError (-32020)`

**Cause**: The HTTP request header `Mcp-Method` does not match the JSON-RPC body `"method"`.  
**Fix**: Ensure your HTTP POST header `Mcp-Method` matches the body method (e.g. `Mcp-Method: tools/call` when `"method": "tools/call"`).

### Q2: `failed to connect (session ID: ): session not found` in Antigravity / Gemini CLI

**Cause**: The client plugin loader is configured to use legacy SSE transport (`"type": "sse"`, `"url": "http://localhost:3000/sse"`), but the server implements the **2026-07-28 Streamable HTTP Transport** specification over `POST /messages`.  
**Fix**: Update your client configuration to point directly to `/messages` using Streamable HTTP:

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

*Note: Alternatively, omit the `"type"` field completely so Antigravity defaults to direct Streamable HTTP.*

### Q3: 401 Unauthorized Error

**Cause**: Missing or invalid authentication credentials in HTTP mode.  
**Fix**: Provide `X-API-Key: <YOUR_API_KEY>` or `Authorization: Bearer <TOKEN>` matching `.env`.

### Q4: Server Stderr Logging Warning

**Cause**: Standard stdout output breaks JSON-RPC communication in Stdio mode.  
**Fix**: All Winston logs are routed strictly to `stderr` to protect Stdio protocol streams.

---

### Need Help?

- Documentation: [docs/TUTORIAL.md](file:///Users/sahil/Projects/mongodb-mcp/docs/TUTORIAL.md)
- Specs: [2026-08-02-developer-onboarding-api-design.md](file:///Users/sahil/Projects/mongodb-mcp/docs/superpowers/specs/2026-08-02-developer-onboarding-api-design.md)
