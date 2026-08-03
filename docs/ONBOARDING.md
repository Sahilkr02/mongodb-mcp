# Developer Onboarding Guide

Welcome to the **MongoDB Memory MCP Server** team! This guide will get you up and running locally in under 5 minutes.

---

## 1. Prerequisites

Ensure you have the following installed on your machine:
- **Node.js**: `>=20.0.0 LTS` (`node -v`)
- **npm**: `>=10.0.0` (`npm -v`)
- **Docker & Docker Compose**: (Optional, for local MongoDB container)

---

## 2. Quick Setup Steps

```bash
# 1. Clone the repository & enter workspace
git clone https://github.com/your-username/mongodb-memory-mcp.git
cd mongodb-mcp

# 2. Install dependencies
npm install

# 3. Copy environment template
cp .env.example .env

# 4. Start local MongoDB container via Docker Compose
docker-compose up -d mongodb

# 5. Run full test suite & linter verification
npm test
npm run lint

# 6. Start the server in Stdio mode
npm start

# Or start the HTTP Network Server on http://localhost:3000
npm run start:http
```

---

## 3. Useful Npm Scripts

| Script Command | Purpose |
|---|---|
| `npm start` | Launch server in Stdio transport mode (for Claude Desktop / Local IDEs) |
| `npm run start:http` | Launch server in HTTP transport mode on port 3000 |
| `npm test` | Execute full Vitest unit & integration test suite (99 tests) |
| `npm run lint` | Execute ESLint check across all JavaScript files |
| `npm run format` | Format entire codebase with Prettier |
| `npm run check-connection` | Execute live connection diagnostic check |
| `npm run generate-auth` | CLI helper script to generate project API keys & JWTs |

---

## 4. Key Code Locations for Common Tasks

- **Adding a new MCP Tool**: Create a handler module in `src/tools/definitions/` and register it in `src/tools/index.js`.
- **Adding a new Dynamic Resource**: Create a module in `src/resources/definitions/` and register it in `src/resources/index.js`.
- **Adding a new AI Prompt Template**: Create a module in `src/prompts/definitions/` and register it in `src/prompts/index.js`.
- **Modifying MongoDB Queries**: Update [MemoryRepository.js](file:///Users/sahil/Projects/mongodb-mcp/src/repositories/memoryRepository.js).
- **Updating Middleware**: Edit `src/middleware/authMiddleware.js`.
