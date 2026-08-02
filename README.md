# MongoDB Memory MCP Server

Production-Ready MongoDB Memory Model Context Protocol (MCP) server for Agentic AI workflows.

## Overview

This project provides a robust, scalable Model Context Protocol (MCP) server built with Node.js and MongoDB. It allows AI agents to persist, retrieve, search, and manage project context, decisions, architecture notes, and domain knowledge across execution sessions.

## Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Protocol**: `@modelcontextprotocol/sdk`
- **Database**: `mongodb` (Native Node.js Driver)
- **Validation**: `zod`
- **Logging**: `winston`
- **Testing**: `vitest` with `mongodb-memory-server`
- **Linting & Formatting**: `eslint` (Flat Config) & `prettier`

## Quick Start

### Installation

```bash
npm install
```

### Environment Configuration

Copy `.env.example` to `.env` and set your MongoDB URI:

```bash
cp .env.example .env
```

Default variables:

```ini
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/agent_memory
LOG_LEVEL=info
```

### Available Scripts

- `npm start`: Run the MCP server in production mode
- `npm run dev`: Run the server with file watching
- `npm test`: Run test suites with Vitest
- `npm run lint`: Run ESLint check
- `npm run format`: Format source files with Prettier

## License

MIT
