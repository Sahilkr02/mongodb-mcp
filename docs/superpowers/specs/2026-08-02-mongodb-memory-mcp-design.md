# Production-Ready MongoDB Memory MCP Server Design Specification

## Multi-Agent & Parallel Collaborative Architecture Edition

**Date:** 2026-08-02  
**Status:** Approved  
**Author:** AI Infrastructure & MCP Architecture Team

---

## 1. Overview & Goal

The goal of this project is to construct a production-ready **MongoDB Memory Model Context Protocol (MCP) Server** from scratch using modern Node.js (ES Modules) and the official `@modelcontextprotocol/sdk`.

The server acts as a persistent, long-term memory engine for AI agents (e.g., Claude Desktop, Cursor, VS Code, or custom AI agents), enabling them to store, search, update, delete, retrieve, and summarize structured project memories across developer workflows.

### Multi-Agent & Parallel Development Requirement

This project is engineered specifically for **collaborative, parallel development** by multiple human developers and specialized AI agents in a single shared repository. The codebase utilizes strict feature isolation, modular registries (eliminating central bottleneck files to prevent merge conflicts), and Clean Architecture principles.

Additionally, this project delivers a comprehensive 23-part master tutorial (`docs/TUTORIAL.md`) explaining every concept, architecture layer, parallel workflow pattern, and production concern.

---

## 2. Technology Stack & Key Decisions

- **Runtime**: Node.js 20+ LTS (ES Modules `type: "module"`)
- **MCP SDK**: Official `@modelcontextprotocol/sdk` (latest v1.x)
- **Database**: MongoDB 7.0+ (MongoDB Node Driver `mongodb`, Native Driver approach)
- **Validation**: Zod schema validation (`zod`)
- **Environment**: `dotenv` with runtime validation
- **Logging**: `winston` structured JSON logger with correlation IDs
- **Testing**: `vitest` unit & integration tests, `mongodb-memory-server`
- **Tooling**: ESLint (Flat config), Prettier, Docker & Docker Compose, GitHub Actions CI

---

## 3. Multi-Agent Domain Ownership & Boundary Matrix

To allow multiple specialized AI agents and human developers to work simultaneously without merge conflicts, the system is segmented into isolated domains:

| Specialized Agent               | Domain Responsibility                                                         | Directory Scope                                |
| :------------------------------ | :---------------------------------------------------------------------------- | :--------------------------------------------- |
| **Architecture Agent**          | Core system interfaces, dependency injection container, server initialization | `src/server.js`, `src/config/`                 |
| **Database Agent**              | MongoClient lifecycle, connection pooling, indexes                            | `src/database/`                                |
| **Backend / Repository Agent**  | MongoDB CRUD queries & aggregation pipelines                                  | `src/repositories/`                            |
| **Service Agent**               | Domain business logic, vector search, analytics                               | `src/services/`                                |
| **MCP Tools Agent**             | Tool definitions, schemas, and execution handlers                             | `src/tools/`                                   |
| **MCP Resources Agent**         | Dynamic URI resolution and resource generators                                | `src/resources/`                               |
| **MCP Prompts Agent**           | AI prompt templates & parameter injection                                     | `src/prompts/`                                 |
| **Middleware & Security Agent** | Correlation IDs, validation, NoSQL injection defense                          | `src/middleware/`, `src/utils/`                |
| **Testing Agent**               | Unit, integration, fixture setup, mock DB tests                               | `tests/`                                       |
| **DevOps Agent**                | Docker, Docker Compose, CI/CD pipelines                                       | `Dockerfile`, `docker-compose.yml`, `.github/` |
| **Documentation Agent**         | 23-Part Tutorial masterclass, README, API specs                               | `docs/`, `README.md`                           |

---

## 4. Parallel Registration Architecture (Merge Conflict Defense)

Instead of registering all MCP tools, resources, and prompts in a single monolithic file (which causes constant merge conflicts when multiple agents add features), we employ **Dynamic Modular Registries**:

```
src/
├── tools/
│   ├── definitions/       # Each tool in its own isolated file
│   │   ├── createMemoryTool.js
│   │   ├── searchMemoryTool.js
│   │   ├── updateMemoryTool.js
│   │   └── ... (15 tool files)
│   └── index.js           # Auto-discovers and registers tools into McpServer
├── resources/
│   ├── definitions/       # Dynamic resource modules
│   │   ├── projectResource.js
│   │   ├── decisionResource.js
│   │   └── ...
│   └── index.js           # Auto-discovers resource providers
└── prompts/
    ├── definitions/       # Prompt template modules
    │   ├── architectureReviewPrompt.js
    │   ├── codeReviewPrompt.js
    │   └── ...
    └── index.js           # Auto-discovers prompt templates
```

An agent adding `vectorSearchTool.js` simply drops a file into `src/tools/definitions/` without editing `src/server.js` or touching any other agent's work.

---

## 5. System Architecture Diagram

```mermaid
graph TD
    Client["MCP Client<br/>(Claude Desktop / Cursor / VS Code / Agent)"]
    Stdio["Stdio Transport<br/>(JSON-RPC 2.0 via stdin/stdout)"]
    SDK["MCP SDK McpServer Instance"]

    subgraph Parallel Modular Layer
        ToolsReg["Tools Registry<br/>(src/tools/index.js)"]
        ResReg["Resources Registry<br/>(src/resources/index.js)"]
        PromptReg["Prompts Registry<br/>(src/prompts/index.js)"]
    end

    subgraph Application Core Layer
        Service["Memory Service<br/>(src/services/memoryService.js)"]
        Repo["Memory Repository<br/>(src/repositories/memoryRepository.js)"]
        DB[("MongoDB 7.0<br/>(Native Driver / Atlas Vector Index)")]
    end

    Client <-->|JSON-RPC 2.0| Stdio
    Stdio <--> SDK
    SDK --> ToolsReg
    SDK --> ResReg
    SDK --> PromptReg
    ToolsReg --> Service
    ResReg --> Service
    PromptReg --> Service
    Service --> Repo
    Repo <--> DB
```

---

## 6. Complete Directory Structure

```
mongo-memory-mcp/
├── src/
│   ├── config/                # Runtime configuration & Zod env validation
│   ├── database/              # MongoClient singleton, pooling, text & vector indexes
│   ├── repositories/          # MemoryRepository data access layer
│   ├── services/              # MemoryService business logic & analytics engine
│   ├── tools/                 # Modular Tool registry & tool handlers
│   │   ├── definitions/       # Isolated 15 tool modules
│   │   └── index.js           # Auto-registry loader
│   ├── resources/             # Dynamic memory:// URI handlers
│   │   ├── definitions/       # Isolated resource templates
│   │   └── index.js           # Resource loader
│   ├── prompts/               # Reusable AI prompt templates
│   │   ├── definitions/       # Isolated prompt modules
│   │   └── index.js           # Prompt loader
│   ├── middleware/            # Logging, correlation ID & error middleware
│   ├── schemas/               # Zod validation schemas for memories & parameters
│   ├── models/                # Memory type definitions & constants
│   ├── utils/                 # Winston logger, error classes, vector embeddings helper
│   └── server.js              # Central entrypoint bootstrapping modular registries
├── tests/                     # Vitest test suite
│   ├── unit/                  # Repository & Service unit tests
│   ├── integration/           # MCP Tools & Resource integration tests
│   └── fixtures/              # Mock memories & in-memory Mongo setup
├── docs/                      # Master 23-Part Tutorial Guide
│   └── TUTORIAL.md
├── .github/
│   └── workflows/
│       └── ci.yml             # GitHub Actions CI for multi-agent PRs
├── Dockerfile                 # Multi-stage production container build
├── docker-compose.yml         # Container stack (Node MCP Server + MongoDB 7)
├── README.md                  # Comprehensive collaboration & setup guide
├── .env.example               # Environment settings template
├── package.json               # ES Modules configuration & dependencies
├── eslint.config.js           # Modern ESLint flat configuration
└── .prettierrc                # Code formatting configuration
```

---

## 7. Data Model & Indexing Strategy

### Memory Document Schema (`src/schemas/memorySchema.js`)

```json
{
  "_id": "ObjectId('65d2f1a3b8c9e0001a2b3c4d')",
  "projectId": "crm-app",
  "type": "decision",
  "title": "Use JWT with RSA256 for API Authentication",
  "content": "Decided to adopt RS256 JWT tokens with public key rotation for stateless auth across microservices.",
  "tags": ["auth", "security", "jwt", "architecture"],
  "metadata": {
    "author": "agent-backend",
    "status": "approved",
    "priority": "high",
    "relatedIssue": "SEC-104"
  },
  "embedding": [0.012, -0.045, 0.892],
  "version": 1,
  "isDeleted": false,
  "createdAt": "2026-08-02T15:00:00.000Z",
  "updatedAt": "2026-08-02T15:00:00.000Z"
}
```

### Memory Types

`decision`, `bug`, `requirement`, `note`, `architecture`, `documentation`, `prompt`, `api`.

### Database Indexes

1. Compound Search Index: `{ projectId: 1, type: 1, isDeleted: 1, createdAt: -1 }`
2. Tag Query Index: `{ projectId: 1, tags: 1, isDeleted: 1 }`
3. Text Index: `{ title: "text", content: "text", tags: "text" }` (weights: `title`=10, `tags`=5, `content`=1).
4. Atlas Vector Search Index: Vector path `embedding`, 1536 dims, cosine similarity.

---

## 8. MCP Tools, Resources & Prompts Matrix

### 15 Isolated Tools (`src/tools/definitions/`)

- CRUD: `createMemoryTool.js`, `getMemoryTool.js`, `updateMemoryTool.js`, `deleteMemoryTool.js`, `listMemoriesTool.js`
- Search: `searchMemoryTool.js`, `searchByTagTool.js`, `searchByTypeTool.js`, `recentMemoriesTool.js`, `vectorSearchMemoryTool.js`
- Context & Analytics: `getProjectContextTool.js`, `summarizeProjectTool.js`
- Conveniences: `addNoteTool.js`, `addBugTool.js`, `addDecisionTool.js`

### Resources (`src/resources/definitions/`)

- `projectResource.js`: `memory://project/{projectId}`
- `decisionResource.js`: `memory://decision/{projectId}`
- `bugsResource.js`: `memory://bugs/{projectId}`
- `requirementsResource.js`: `memory://requirements/{projectId}`
- `architectureResource.js`: `memory://architecture/{projectId}`
- `notesResource.js`: `memory://notes/{projectId}`

### Prompts (`src/prompts/definitions/`)

- `architectureReviewPrompt.js`
- `codeReviewPrompt.js`
- `documentationGeneratorPrompt.js`
- `sprintSummaryPrompt.js`
- `bugAnalysisPrompt.js`
- `requirementSummaryPrompt.js`

---

## 9. Testing, DevOps & 23-Part Master Tutorial

- **Vitest Unit & Integration Tests**: Validating all isolated tools, services, and repositories against `mongodb-memory-server`.
- **CI/CD Pipeline**: `.github/workflows/ci.yml` verifying linting, formatting, unit tests, and integration tests on PRs.
- **Docker Production Stack**: Multi-stage build with Docker Compose healthchecks.
- **23-Part Master Tutorial (`docs/TUTORIAL.md`)**: Complete pedagogical textbook covering Parts 1 through 23 with Mermaid diagrams, step-by-step code, line breakdowns, common pitfalls, quizzes, exercises, and answers.
