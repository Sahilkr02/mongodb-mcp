# Folder Structure & File Responsibilities

## 1. Directory Tree Overview

```text
mongodb-mcp/
├── .agents/
│   └── rules/
│       └── mcp-memory.md              # AI Agent pre-flight memory rules
├── .cursor/
│   ├── rules/
│   │   └── mcp-memory.mdc             # Cursor AI rule definition
│   └── mcp.json                       # Cursor workspace MCP server config
├── .vscode/
│   └── mcp.json                       # VS Code workspace MCP server config
├── docs/                              # Comprehensive documentation suite
│   ├── PROJECT_OVERVIEW.md
│   ├── ARCHITECTURE.md
│   ├── FOLDER_STRUCTURE.md
│   ├── MODULES.md
│   ├── API_REFERENCE.md
│   ├── DATABASE.md
│   ├── SECURITY.md
│   ├── AUTHENTICATION.md
│   ├── CONFIGURATION.md
│   ├── ERROR_HANDLING.md
│   ├── PERFORMANCE.md
│   ├── TESTING.md
│   ├── DEPLOYMENT.md
│   ├── CODE_STANDARDS.md
│   ├── DESIGN_PATTERNS.md
│   ├── CONTRIBUTING.md
│   ├── ONBOARDING.md
│   ├── TECHNICAL_DEBT.md
│   ├── IMPROVEMENTS.md
│   ├── AI_CONTEXT.md
│   ├── USER_GUIDE.md
│   └── TUTORIAL.md
├── src/                               # Application source code
│   ├── config/                        # Environment & config validation
│   │   └── index.js
│   ├── database/                      # MongoDB connection pool & indexing
│   │   └── index.js
│   ├── mcp/                           # MCP 2026-07-28 protocol handlers
│   │   └── discoverHandler.js
│   ├── middleware/                    # Express auth & protocol middleware
│   │   ├── authMiddleware.js
│   │   └── mcpMetaMiddleware.js
│   ├── models/                        # Protocol constants & error hierarchy
│   │   └── mcpSpecConstants.js
│   ├── prompts/                       # MCP Prompt Templates Engine
│   │   ├── index.js
│   │   └── definitions/               # 6 Prompt definition modules
│   ├── repositories/                  # MongoDB Data Access Repositories
│   │   ├── memoryRepository.js
│   │   ├── projectRepository.js
│   │   ├── developerRepository.js
│   │   └── apiKeyRepository.js
│   ├── resources/                     # MCP Dynamic Resources (`memory://`)
│   │   ├── index.js
│   │   └── definitions/               # 6 Resource definition modules
│   ├── schemas/                       # Zod validation schemas
│   │   ├── memorySchema.js
│   │   ├── projectSchema.js
│   │   ├── developerSchema.js
│   │   └── apiKeySchema.js
│   ├── services/                      # Core Business Logic Services
│   │   ├── memoryService.js
│   │   └── developerService.js
│   ├── tools/                         # Modular MCP Tools Registry (15 tools)
│   │   ├── index.js
│   │   └── definitions/               # 15 Isolated tool handlers
│   ├── transports/                    # Transport layer (Express HTTP / SSE)
│   │   └── httpServer.js
│   ├── utils/                         # Utilities, logger, diagnostic scripts
│   │   ├── logger.js
│   │   ├── errors.js
│   │   ├── postmanGenerator.js
│   │   ├── testConnection.js
│   │   ├── generateAuth.js
│   │   ├── loadTodoNativeContext.js
│   │   ├── insertApiKey.js
│   │   ├── auditDiagnostics.js
│   │   ├── testSseClientHandshake.js
│   │   └── testPort3000Live.js
│   └── server.js                      # Main server entrypoint & bootstrap
├── tests/                             # Vitest Test Suite (99 tests)
│   ├── unit/                          # Unit test files
│   └── integration/                   # Integration test files
├── .env.example                       # Environment template
├── .eslintrc.json                     # Flat ESLint configuration
├── .mcp.json                          # Workspace MCP config
├── CLAUDE.md                          # Claude agent memory directive
├── Dockerfile                         # Multi-stage production Dockerfile
├── docker-compose.yml                 # Docker Compose deployment stack
├── package.json                       # Dependencies & npm scripts
└── README.md                          # Master GitHub README
```

---

## 2. Naming Conventions & Import Rules

- **Filenames**: `camelCase.js` for source files, `kebab-case.md` for documentation.
- **Directories**: `lowercase` plural noun folders (`repositories`, `services`, `tools`, `resources`, `prompts`).
- **Imports**: Mandatory `.js` extensions on all relative ESM import statements (e.g. `import { config } from "./config/index.js"`).
- **Separation**: Tool handlers in `src/tools/definitions/` MUST NOT import HTTP transports directly.
