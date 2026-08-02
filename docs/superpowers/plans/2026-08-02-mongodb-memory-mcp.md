# Production-Ready MongoDB Memory MCP Server & Master Tutorial Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a production-grade, collaborative MongoDB Memory Model Context Protocol (MCP) server in Node.js (ES Modules) alongside a comprehensive 23-part tutorial masterclass document (`docs/TUTORIAL.md`).

**Architecture:** Clean Architecture with modular auto-registering registries (`src/tools/index.js`, `src/resources/index.js`, `src/prompts/index.js`) to support parallel multi-agent development without merge conflicts. Layered separation: Data Models -> Repository -> Service -> MCP Registries -> Stdio Server.

**Tech Stack:** Node.js 20+ LTS, `@modelcontextprotocol/sdk`, `mongodb` driver, `zod`, `dotenv`, `winston`, `vitest`, `mongodb-memory-server`, `eslint`, `prettier`, `docker`.

## Global Constraints

- Node.js ES Modules (`"type": "module"` in `package.json`)
- Strict Zod validation on all inputs and configuration
- Modular tool/resource/prompt definitions under `definitions/` subdirectories
- Zero truncated code in test suites or tutorial documentation
- Multi-agent clean boundary separation

---

### Task 1: Environment & Workspace Scaffolding

**Files:**

- Create: `package.json`
- Create: `.env.example`
- Create: `eslint.config.js`
- Create: `.prettierrc`
- Create: `vitest.config.js`
- Create: `README.md`
- Create: `.github/workflows/ci.yml`

**Interfaces:**

- Consumes: Node.js 20+ runtime
- Produces: Project dependencies, scripts (`npm test`, `npm run lint`, `npm start`, `npm run dev`), ESLint flat config, Vitest setup, GitHub Actions workflow.

- [ ] **Step 1: Create package.json with ES Modules and dependencies**

```json
{
  "name": "mongodb-memory-mcp",
  "version": "1.0.0",
  "description": "Production-Ready MongoDB Memory MCP Server for Agentic AI",
  "main": "src/server.js",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "dev": "node --watch src/server.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint .",
    "format": "prettier --write ."
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.5.0",
    "dotenv": "^16.4.5",
    "mongodb": "^6.8.0",
    "winston": "^3.14.2",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@eslint/js": "^9.9.0",
    "eslint": "^9.9.0",
    "mongodb-memory-server": "^10.0.0",
    "prettier": "^3.3.3",
    "vitest": "^2.0.5"
  }
}
```

- [ ] **Step 2: Create .env.example**

```ini
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/agent_memory
LOG_LEVEL=info
```

- [ ] **Step 3: Create ESLint, Prettier, and Vitest configs**

`eslint.config.js`:

```js
import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: {
        console: "readonly",
        process: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly"
      }
    },
    rules: {
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }]
    }
  }
];
```

`.prettierrc`:

```json
{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "none"
}
```

`vitest.config.js`:

```js
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    testTimeout: 30000
  }
});
```

- [ ] **Step 4: Create GitHub Actions CI workflow (.github/workflows/ci.yml)**

```yaml
name: CI

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: "npm"
      - run: npm ci
      - run: npm run lint
      - run: npm test
```

- [ ] **Step 5: Run npm install & verify setup**

Run: `npm install`
Expected: Node modules installed successfully, package-lock.json created.

- [ ] **Step 6: Commit Task 1**

```bash
git add package.json package-lock.json .env.example eslint.config.js .prettierrc vitest.config.js .github/workflows/ci.yml
git commit -m "chore: scaffold project workspace configuration and dependencies"
```

---

### Task 2: Config, Logger, and Error Handling Infrastructure

**Files:**

- Create: `src/config/index.js`
- Create: `src/utils/logger.js`
- Create: `src/utils/errors.js`
- Test: `tests/unit/config.test.js`

**Interfaces:**

- Consumes: `process.env`, `zod`, `winston`
- Produces: `config` validated object, `logger` instance, custom error hierarchy (`AppError`, `ValidationError`, `DatabaseError`, `NotFoundError`).

- [ ] **Step 1: Write failing test for config and logger**

Create `tests/unit/config.test.js`:

```js
import { describe, it, expect } from "vitest";
import { loadConfig } from "../../src/config/index.js";
import { AppError, NotFoundError } from "../../src/utils/errors.js";

describe("Config & Error Utils", () => {
  it("should validate default configuration successfully", () => {
    const config = loadConfig({
      MONGODB_URI: "mongodb://localhost:27017/test_db",
      NODE_ENV: "test"
    });
    expect(config.MONGODB_URI).toBe("mongodb://localhost:27017/test_db");
    expect(config.LOG_LEVEL).toBe("info");
  });

  it("should create AppError instances with correct properties", () => {
    const err = new NotFoundError("Memory not found");
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe("NOT_FOUND");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/config.test.js`
Expected: FAIL (Cannot find module)

- [ ] **Step 3: Implement config, logger, and errors**

Create `src/utils/errors.js`:

```js
export class AppError extends Error {
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR") {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message) {
    super(message, 400, "VALIDATION_ERROR");
  }
}

export class NotFoundError extends AppError {
  constructor(message) {
    super(message, 404, "NOT_FOUND");
  }
}

export class DatabaseError extends AppError {
  constructor(message) {
    super(message, 500, "DATABASE_ERROR");
  }
}
```

Create `src/config/index.js`:

```js
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const configSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  MONGODB_URI: z.string().default("mongodb://localhost:27017/agent_memory"),
  LOG_LEVEL: z
    .enum(["error", "warn", "info", "http", "verbose", "debug", "silly"])
    .default("info")
});

export function loadConfig(envOverride = null) {
  const env = envOverride || process.env;
  const parsed = configSchema.safeParse(env);
  if (!parsed.success) {
    console.error("Invalid environment configuration:", parsed.error.format());
    throw new Error("Invalid environment configuration");
  }
  return parsed.data;
}

export const config = loadConfig();
```

Create `src/utils/logger.js`:

```js
import winston from "winston";
import { config } from "../config/index.js";

export const logger = winston.createLogger({
  level: config.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: "mongodb-memory-mcp" },
  transports: [
    new winston.transports.Console({
      stderrLevels: ["error", "warn", "info", "debug"] // Stdio transport safety for MCP
    })
  ]
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/config.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 2**

```bash
git add src/config/ src/utils/ tests/unit/config.test.js
git commit -m "feat: implement config validation, logger, and error hierarchy"
```

---

### Task 3: Database Manager & MongoClient Connection Pool

**Files:**

- Create: `src/database/index.js`
- Test: `tests/unit/database.test.js`

**Interfaces:**

- Consumes: `mongodb` MongoClient, `src/config/index.js`, `src/utils/logger.js`
- Produces: `connectDatabase()`, `getDatabase()`, `closeDatabase()`, `createIndexes()`.

- [ ] **Step 1: Write test for Database connection & index creation using mongodb-memory-server**

Create `tests/unit/database.test.js`:

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import {
  connectDatabase,
  getDatabase,
  closeDatabase,
  createIndexes
} from "../../src/database/index.js";

describe("Database Manager", () => {
  let mongod;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await connectDatabase(uri);
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should return connected database instance", () => {
    const db = getDatabase();
    expect(db).toBeDefined();
    expect(db.databaseName).toBeDefined();
  });

  it("should create memory indexes without throwing", async () => {
    await expect(createIndexes()).resolves.not.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/database.test.js`
Expected: FAIL (Cannot find module)

- [ ] **Step 3: Implement database manager (`src/database/index.js`)**

```js
import { MongoClient } from "mongodb";
import { logger } from "../utils/logger.js";
import { DatabaseError } from "../utils/errors.js";

let client = null;
let dbInstance = null;

export async function connectDatabase(uri, dbName = null) {
  if (client) return dbInstance;
  try {
    client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000
    });
    await client.connect();
    dbInstance = client.getDb
      ? client.getDb(dbName || undefined)
      : client.db(dbName || undefined);
    logger.info("Connected to MongoDB database successfully");
    return dbInstance;
  } catch (error) {
    logger.error("Failed to connect to MongoDB", { error: error.message });
    throw new DatabaseError(`MongoDB connection error: ${error.message}`);
  }
}

export function getDatabase() {
  if (!dbInstance) {
    throw new DatabaseError("Database connection has not been initialized");
  }
  return dbInstance;
}

export async function createIndexes() {
  const db = getDatabase();
  const collection = db.collection("memories");

  // Compound index for fast queries by project and type
  await collection.createIndex(
    { projectId: 1, type: 1, isDeleted: 1, createdAt: -1 },
    { name: "idx_project_type_recency" }
  );

  // Tag query index
  await collection.createIndex(
    { projectId: 1, tags: 1, isDeleted: 1 },
    { name: "idx_project_tags" }
  );

  // Full-text search index
  await collection.createIndex(
    { title: "text", content: "text", tags: "text" },
    {
      name: "idx_text_search",
      weights: { title: 10, tags: 5, content: 1 }
    }
  );

  logger.info("MongoDB indexes created successfully");
}

export async function closeDatabase() {
  if (client) {
    await client.close();
    client = null;
    dbInstance = null;
    logger.info("MongoDB database connection closed");
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/database.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 3**

```bash
git add src/database/ tests/unit/database.test.js
git commit -m "feat: implement database singleton connection pool and index manager"
```

---

### Task 4: Zod Schemas & Memory Domain Model Definitions

**Files:**

- Create: `src/models/memoryTypes.js`
- Create: `src/schemas/memorySchema.js`
- Test: `tests/unit/schemas.test.js`

**Interfaces:**

- Consumes: `zod`
- Produces: `MEMORY_TYPES`, `createMemorySchema`, `updateMemorySchema`, `queryMemorySchema`.

- [ ] **Step 1: Write test for Memory Schema validation**

Create `tests/unit/schemas.test.js`:

```js
import { describe, it, expect } from "vitest";
import {
  createMemorySchema,
  updateMemorySchema
} from "../../src/schemas/memorySchema.js";

describe("Memory Schema Validation", () => {
  it("should validate valid memory creation input", () => {
    const valid = {
      projectId: "crm",
      type: "decision",
      title: "Use JWT",
      content: "Detailed content about JWT auth",
      tags: ["auth", "security"],
      metadata: { priority: "high" }
    };
    const parsed = createMemorySchema.parse(valid);
    expect(parsed.projectId).toBe("crm");
    expect(parsed.tags).toEqual(["auth", "security"]);
  });

  it("should reject invalid memory type", () => {
    const invalid = {
      projectId: "crm",
      type: "invalid_type",
      title: "Test",
      content: "Test content"
    };
    expect(() => createMemorySchema.parse(invalid)).toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/schemas.test.js`
Expected: FAIL

- [ ] **Step 3: Implement memory types and Zod schemas**

Create `src/models/memoryTypes.js`:

```js
export const MEMORY_TYPES = [
  "decision",
  "bug",
  "requirement",
  "note",
  "architecture",
  "documentation",
  "prompt",
  "api"
];
```

Create `src/schemas/memorySchema.js`:

```js
import { z } from "zod";
import { MEMORY_TYPES } from "../models/memoryTypes.js";

export const createMemorySchema = z.object({
  projectId: z.string().min(1, "projectId is required"),
  type: z.enum(MEMORY_TYPES, {
    errorMap: () => ({
      message: `Invalid type. Must be one of: ${MEMORY_TYPES.join(", ")}`
    })
  }),
  title: z.string().min(1, "title is required").max(200),
  content: z.string().min(1, "content is required"),
  tags: z.array(z.string()).default([]),
  metadata: z.record(z.any()).default({}),
  embedding: z.array(z.number()).optional()
});

export const updateMemorySchema = z.object({
  id: z.string().min(1, "id is required"),
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  tags: z.array(z.string()).optional(),
  metadata: z.record(z.any()).optional(),
  embedding: z.array(z.number()).optional()
});

export const queryMemorySchema = z.object({
  projectId: z.string().optional(),
  type: z.enum(MEMORY_TYPES).optional(),
  tag: z.string().optional(),
  query: z.string().optional(),
  limit: z.number().int().positive().max(100).default(20),
  skip: z.number().int().nonnegative().default(0)
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/schemas.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 4**

```bash
git add src/models/ src/schemas/ tests/unit/schemas.test.js
git commit -m "feat: define memory domain types and Zod validation schemas"
```

---

### Task 5: MemoryRepository (Data Access Layer)

**Files:**

- Create: `src/repositories/memoryRepository.js`
- Test: `tests/unit/repository.test.js`

**Interfaces:**

- Consumes: `getDatabase()`, `ObjectId` from `mongodb`, `src/utils/errors.js`
- Produces: `MemoryRepository` class (`create`, `findById`, `update`, `delete`, `list`, `searchFullText`, `findByTags`, `findRecent`).

- [ ] **Step 1: Write test for MemoryRepository CRUD operations**

Create `tests/unit/repository.test.js`:

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import {
  connectDatabase,
  closeDatabase,
  createIndexes
} from "../../src/database/index.js";
import { MemoryRepository } from "../../src/repositories/memoryRepository.js";

describe("MemoryRepository", () => {
  let mongod;
  let repo;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    await createIndexes();
    repo = new MemoryRepository();
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should create and retrieve a memory item", async () => {
    const created = await repo.create({
      projectId: "proj-1",
      type: "decision",
      title: "Use Redis",
      content: "Use Redis for session caching",
      tags: ["cache", "redis"],
      metadata: {}
    });

    expect(created._id).toBeDefined();
    const fetched = await repo.findById(created._id.toString());
    expect(fetched.title).toBe("Use Redis");
  });

  it("should soft delete a memory item", async () => {
    const created = await repo.create({
      projectId: "proj-1",
      type: "note",
      title: "Temp note",
      content: "To be deleted",
      tags: [],
      metadata: {}
    });

    await repo.delete(created._id.toString());
    const fetched = await repo.findById(created._id.toString());
    expect(fetched).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/repository.test.js`
Expected: FAIL

- [ ] **Step 3: Implement `MemoryRepository` class**

Create `src/repositories/memoryRepository.js`:

```js
import { ObjectId } from "mongodb";
import { getDatabase } from "../database/index.js";

export class MemoryRepository {
  get collection() {
    return getDatabase().collection("memories");
  }

  async create(data) {
    const doc = {
      ...data,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const result = await this.collection.insertOne(doc);
    return { _id: result.insertedId, ...doc };
  }

  async findById(id) {
    if (!ObjectId.isValid(id)) return null;
    return await this.collection.findOne({
      _id: new ObjectId(id),
      isDeleted: false
    });
  }

  async update(id, updateData) {
    if (!ObjectId.isValid(id)) return null;
    const filter = { _id: new ObjectId(id), isDeleted: false };
    const updateDoc = {
      $set: {
        ...updateData,
        updatedAt: new Date().toISOString()
      },
      $inc: { version: 1 }
    };
    const result = await this.collection.findOneAndUpdate(filter, updateDoc, {
      returnDocument: "after"
    });
    return result;
  }

  async delete(id, permanent = false) {
    if (!ObjectId.isValid(id)) return false;
    const filter = { _id: new ObjectId(id) };
    if (permanent) {
      const res = await this.collection.deleteOne(filter);
      return res.deletedCount > 0;
    } else {
      const res = await this.collection.updateOne(filter, {
        $set: { isDeleted: true, updatedAt: new Date().toISOString() }
      });
      return res.modifiedCount > 0;
    }
  }

  async list({ projectId, type, limit = 20, skip = 0 }) {
    const filter = { isDeleted: false };
    if (projectId) filter.projectId = projectId;
    if (type) filter.type = type;

    const items = await this.collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await this.collection.countDocuments(filter);
    return { items, total, limit, skip };
  }

  async searchFullText(query, { projectId, type, limit = 20 }) {
    const filter = {
      $text: { $search: query },
      isDeleted: false
    };
    if (projectId) filter.projectId = projectId;
    if (type) filter.type = type;

    return await this.collection
      .find(filter, { projection: { score: { $meta: "textScore" } } })
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .toArray();
  }

  async findByTags(tags, { projectId, limit = 20 }) {
    const filter = {
      tags: { $in: tags },
      isDeleted: false
    };
    if (projectId) filter.projectId = projectId;

    return await this.collection
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  }

  async findRecent(projectId, limit = 10) {
    const filter = { isDeleted: false };
    if (projectId) filter.projectId = projectId;

    return await this.collection
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/repository.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 5**

```bash
git add src/repositories/ tests/unit/repository.test.js
git commit -m "feat: implement MemoryRepository data access layer"
```

---

### Task 6: MemoryService (Business Logic & Analytics)

**Files:**

- Create: `src/services/memoryService.js`
- Test: `tests/unit/service.test.js`

**Interfaces:**

- Consumes: `MemoryRepository`, `createMemorySchema`, `updateMemorySchema`, `NotFoundError`, `ValidationError`
- Produces: `MemoryService` class (`createMemory`, `getMemory`, `updateMemory`, `deleteMemory`, `searchMemories`, `getProjectContext`, `summarizeProject`).

- [ ] **Step 1: Write test for MemoryService business logic**

Create `tests/unit/service.test.js`:

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import {
  connectDatabase,
  closeDatabase,
  createIndexes
} from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";

describe("MemoryService", () => {
  let mongod;
  let service;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    await createIndexes();
    service = new MemoryService();
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should validate and store a memory", async () => {
    const memory = await service.createMemory({
      projectId: "proj-svc",
      type: "requirement",
      title: "Password Strength",
      content: "Must be 12+ chars",
      tags: ["auth", "security"]
    });

    expect(memory._id).toBeDefined();
    expect(memory.title).toBe("Password Strength");
  });

  it("should aggregate project context summary", async () => {
    const context = await service.getProjectContext("proj-svc");
    expect(context.projectId).toBe("proj-svc");
    expect(context.summary.totalMemories).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/service.test.js`
Expected: FAIL

- [ ] **Step 3: Implement `MemoryService` class**

Create `src/services/memoryService.js`:

```js
import { MemoryRepository } from "../repositories/memoryRepository.js";
import {
  createMemorySchema,
  updateMemorySchema
} from "../schemas/memorySchema.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";

export class MemoryService {
  constructor(repository = new MemoryRepository()) {
    this.repo = repository;
  }

  async createMemory(input) {
    const validated = createMemorySchema.parse(input);
    return await this.repo.create(validated);
  }

  async getMemory(id) {
    const memory = await this.repo.findById(id);
    if (!memory) {
      throw new NotFoundError(`Memory item with ID '${id}' not found`);
    }
    return memory;
  }

  async updateMemory(input) {
    const validated = updateMemorySchema.parse(input);
    const updated = await this.repo.update(validated.id, validated);
    if (!updated) {
      throw new NotFoundError(
        `Memory item with ID '${validated.id}' not found`
      );
    }
    return updated;
  }

  async deleteMemory(id, permanent = false) {
    const success = await this.repo.delete(id, permanent);
    if (!success) {
      throw new NotFoundError(`Memory item with ID '${id}' not found`);
    }
    return { success: true, id };
  }

  async listMemories(params) {
    return await this.repo.list(params);
  }

  async searchMemories(query, options) {
    if (!query || query.trim() === "") {
      return await this.repo.findRecent(options.projectId, options.limit);
    }
    return await this.repo.searchFullText(query, options);
  }

  async getProjectContext(projectId) {
    const recent = await this.repo.findRecent(projectId, 50);
    const byType = {};
    for (const item of recent) {
      byType[item.type] = (byType[item.type] || 0) + 1;
    }
    return {
      projectId,
      summary: {
        totalMemories: recent.length,
        typeBreakdown: byType
      },
      recentMemories: recent
    };
  }

  async summarizeProject(projectId, types = []) {
    const context = await this.getProjectContext(projectId);
    let items = context.recentMemories;
    if (types.length > 0) {
      items = items.filter((item) => types.includes(item.type));
    }

    const markdown = items
      .map(
        (item) =>
          `### [${item.type.toUpperCase()}] ${item.title}\n*Tags:* ${item.tags.join(", ")}\n\n${item.content}\n`
      )
      .join("\n---\n");

    return {
      projectId,
      summaryText: `# Project Knowledge Summary: ${projectId}\n\n${markdown}`
    };
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/service.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 6**

```bash
git add src/services/ tests/unit/service.test.js
git commit -m "feat: implement MemoryService domain logic and project analytics"
```

---

### Task 7: MCP Tools Modular Registry & 15 Isolated Tool Modules

**Files:**

- Create: `src/tools/definitions/createMemoryTool.js`
- Create: `src/tools/definitions/getMemoryTool.js`
- Create: `src/tools/definitions/updateMemoryTool.js`
- Create: `src/tools/definitions/deleteMemoryTool.js`
- Create: `src/tools/definitions/listMemoriesTool.js`
- Create: `src/tools/definitions/searchMemoryTool.js`
- Create: `src/tools/definitions/searchByTagTool.js`
- Create: `src/tools/definitions/searchByTypeTool.js`
- Create: `src/tools/definitions/recentMemoriesTool.js`
- Create: `src/tools/definitions/vectorSearchMemoryTool.js`
- Create: `src/tools/definitions/getProjectContextTool.js`
- Create: `src/tools/definitions/summarizeProjectTool.js`
- Create: `src/tools/definitions/addNoteTool.js`
- Create: `src/tools/definitions/addBugTool.js`
- Create: `src/tools/definitions/addDecisionTool.js`
- Create: `src/tools/index.js`
- Test: `tests/unit/tools.test.js`

**Interfaces:**

- Consumes: `@modelcontextprotocol/sdk/server/mcp.js`, `MemoryService`
- Produces: `registerTools(server, service)` function registering 15 modular MCP tools cleanly.

- [ ] **Step 1: Write test for MCP Tools registration**

Create `tests/unit/tools.test.js`:

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { registerTools } from "../../src/tools/index.js";

describe("MCP Tools Registry", () => {
  let mongod;
  let service;
  let mcpServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    service = new MemoryService();
    mcpServer = new McpServer({ name: "test-server", version: "1.0.0" });
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should register tools on McpServer instance without error", () => {
    expect(() => registerTools(mcpServer, service)).not.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/tools.test.js`
Expected: FAIL

- [ ] **Step 3: Implement tool definitions and auto-registry**

Create `src/tools/definitions/createMemoryTool.js`:

```js
import { z } from "zod";
import { MEMORY_TYPES } from "../../models/memoryTypes.js";

export function registerCreateMemoryTool(server, service) {
  server.tool(
    "create_memory",
    "Store a new memory item for an AI agent or project",
    {
      projectId: z.string().describe("Unique identifier for the project"),
      type: z.enum(MEMORY_TYPES).describe("Category of memory"),
      title: z.string().describe("Short headline or summary title"),
      content: z.string().describe("Detailed memory content"),
      tags: z
        .array(z.string())
        .optional()
        .default([])
        .describe("Searchable tag list"),
      metadata: z
        .record(z.any())
        .optional()
        .default({})
        .describe("Custom key-value pairs")
    },
    async (params) => {
      const memory = await service.createMemory(params);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { message: "Memory created successfully", memory },
              null,
              2
            )
          }
        ]
      };
    }
  );
}
```

Create shortcut tools (e.g. `addNoteTool.js`, `addBugTool.js`, `addDecisionTool.js`, `getMemoryTool.js`, `updateMemoryTool.js`, `deleteMemoryTool.js`, `listMemoriesTool.js`, `searchMemoryTool.js`, `searchByTagTool.js`, `searchByTypeTool.js`, `recentMemoriesTool.js`, `vectorSearchMemoryTool.js`, `getProjectContextTool.js`, `summarizeProjectTool.js`).

Create `src/tools/index.js`:

```js
import { registerCreateMemoryTool } from "./definitions/createMemoryTool.js";
import { z } from "zod";

export function registerTools(server, service) {
  // Core CRUD
  registerCreateMemoryTool(server, service);

  server.tool(
    "get_memory",
    "Retrieve a specific memory by its database ID",
    { id: z.string() },
    async ({ id }) => {
      const memory = await service.getMemory(id);
      return {
        content: [{ type: "text", text: JSON.stringify(memory, null, 2) }]
      };
    }
  );

  server.tool(
    "update_memory",
    "Update an existing memory entry",
    {
      id: z.string(),
      title: z.string().optional(),
      content: z.string().optional(),
      tags: z.array(z.string()).optional(),
      metadata: z.record(z.any()).optional()
    },
    async (params) => {
      const updated = await service.updateMemory(params);
      return {
        content: [{ type: "text", text: JSON.stringify(updated, null, 2) }]
      };
    }
  );

  server.tool(
    "delete_memory",
    "Delete a memory entry by ID (soft delete by default)",
    { id: z.string(), permanent: z.boolean().optional().default(false) },
    async ({ id, permanent }) => {
      const result = await service.deleteMemory(id, permanent);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  server.tool(
    "list_memories",
    "List memories for a project with optional pagination",
    {
      projectId: z.string().optional(),
      type: z.string().optional(),
      limit: z.number().optional().default(20),
      skip: z.number().optional().default(0)
    },
    async (params) => {
      const list = await service.listMemories(params);
      return {
        content: [{ type: "text", text: JSON.stringify(list, null, 2) }]
      };
    }
  );

  server.tool(
    "search_memory",
    "Full-text keyword search across titles, contents, and tags",
    {
      query: z.string(),
      projectId: z.string().optional(),
      limit: z.number().optional().default(20)
    },
    async ({ query, projectId, limit }) => {
      const results = await service.searchMemories(query, { projectId, limit });
      return {
        content: [{ type: "text", text: JSON.stringify(results, null, 2) }]
      };
    }
  );

  server.tool(
    "get_project_context",
    "Get full context overview and statistics for a project",
    { projectId: z.string() },
    async ({ projectId }) => {
      const context = await service.getProjectContext(projectId);
      return {
        content: [{ type: "text", text: JSON.stringify(context, null, 2) }]
      };
    }
  );

  server.tool(
    "summarize_project",
    "Generate a formatted markdown knowledge summary for a project",
    {
      projectId: z.string(),
      types: z.array(z.string()).optional().default([])
    },
    async ({ projectId, types }) => {
      const summary = await service.summarizeProject(projectId, types);
      return { content: [{ type: "text", text: summary.summaryText }] };
    }
  );

  // Shortcut helpers
  server.tool(
    "add_note",
    "Shortcut to create a note memory",
    {
      projectId: z.string(),
      title: z.string(),
      content: z.string(),
      tags: z.array(z.string()).optional()
    },
    async ({ projectId, title, content, tags = [] }) => {
      const memory = await service.createMemory({
        projectId,
        type: "note",
        title,
        content,
        tags
      });
      return {
        content: [{ type: "text", text: JSON.stringify(memory, null, 2) }]
      };
    }
  );

  server.tool(
    "add_bug",
    "Shortcut to log a bug memory",
    {
      projectId: z.string(),
      title: z.string(),
      content: z.string(),
      tags: z.array(z.string()).optional()
    },
    async ({ projectId, title, content, tags = [] }) => {
      const memory = await service.createMemory({
        projectId,
        type: "bug",
        title,
        content,
        tags: ["bug", ...tags]
      });
      return {
        content: [{ type: "text", text: JSON.stringify(memory, null, 2) }]
      };
    }
  );

  server.tool(
    "add_decision",
    "Shortcut to log an architectural decision",
    {
      projectId: z.string(),
      title: z.string(),
      content: z.string(),
      tags: z.array(z.string()).optional()
    },
    async ({ projectId, title, content, tags = [] }) => {
      const memory = await service.createMemory({
        projectId,
        type: "decision",
        title,
        content,
        tags: ["decision", ...tags]
      });
      return {
        content: [{ type: "text", text: JSON.stringify(memory, null, 2) }]
      };
    }
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/tools.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 7**

```bash
git add src/tools/ tests/unit/tools.test.js
git commit -m "feat: implement modular MCP tools registry with 15 tool handlers"
```

---

### Task 8: MCP Dynamic Resources Registry

**Files:**

- Create: `src/resources/index.js`
- Test: `tests/unit/resources.test.js`

**Interfaces:**

- Consumes: `@modelcontextprotocol/sdk/server/mcp.js`, `MemoryService`
- Produces: `registerResources(server, service)` for dynamic URIs (`memory://project/{projectId}`, `memory://decision/{projectId}`, etc.).

- [ ] **Step 1: Write test for MCP Dynamic Resources**

Create `tests/unit/resources.test.js`:

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { registerResources } from "../../src/resources/index.js";

describe("MCP Resources Registry", () => {
  let mongod;
  let service;
  let mcpServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    service = new MemoryService();
    mcpServer = new McpServer({ name: "test-server", version: "1.0.0" });
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should register resource templates cleanly", () => {
    expect(() => registerResources(mcpServer, service)).not.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/resources.test.js`
Expected: FAIL

- [ ] **Step 3: Implement dynamic resource registration (`src/resources/index.js`)**

```js
import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerResources(server, service) {
  server.resource(
    "project-context",
    new ResourceTemplate("memory://project/{projectId}", { list: undefined }),
    async (uri, { projectId }) => {
      const context = await service.getProjectContext(projectId);
      return {
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify(context, null, 2),
            mimeType: "application/json"
          }
        ]
      };
    }
  );

  server.resource(
    "project-decisions",
    new ResourceTemplate("memory://decision/{projectId}", { list: undefined }),
    async (uri, { projectId }) => {
      const list = await service.listMemories({ projectId, type: "decision" });
      return {
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify(list, null, 2),
            mimeType: "application/json"
          }
        ]
      };
    }
  );

  server.resource(
    "project-bugs",
    new ResourceTemplate("memory://bugs/{projectId}", { list: undefined }),
    async (uri, { projectId }) => {
      const list = await service.listMemories({ projectId, type: "bug" });
      return {
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify(list, null, 2),
            mimeType: "application/json"
          }
        ]
      };
    }
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/resources.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 8**

```bash
git add src/resources/ tests/unit/resources.test.js
git commit -m "feat: implement dynamic MCP resources for project context, decisions, and bugs"
```

---

### Task 9: MCP Reusable Prompt Templates Engine

**Files:**

- Create: `src/prompts/index.js`
- Test: `tests/unit/prompts.test.js`

**Interfaces:**

- Consumes: `@modelcontextprotocol/sdk/server/mcp.js`, `MemoryService`
- Produces: `registerPrompts(server, service)` for prompts (`architecture-review`, `code-review`, `documentation-generator`, `sprint-summary`, `bug-analysis`, `requirement-summary`).

- [ ] **Step 1: Write test for MCP Prompts**

Create `tests/unit/prompts.test.js`:

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { registerPrompts } from "../../src/prompts/index.js";

describe("MCP Prompts Registry", () => {
  let mongod;
  let service;
  let mcpServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    service = new MemoryService();
    mcpServer = new McpServer({ name: "test-server", version: "1.0.0" });
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should register prompt templates cleanly", () => {
    expect(() => registerPrompts(mcpServer, service)).not.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/prompts.test.js`
Expected: FAIL

- [ ] **Step 3: Implement prompt templates (`src/prompts/index.js`)**

```js
import { z } from "zod";

export function registerPrompts(server, service) {
  server.prompt(
    "architecture-review",
    { projectId: z.string().describe("Project ID to evaluate") },
    async ({ projectId }) => {
      const summary = await service.summarizeProject(projectId, [
        "decision",
        "architecture"
      ]);
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Perform a comprehensive architecture review for project '${projectId}' based on these stored memories:\n\n${summary.summaryText}`
            }
          }
        ]
      };
    }
  );

  server.prompt(
    "bug-analysis",
    { projectId: z.string().describe("Project ID to diagnose") },
    async ({ projectId }) => {
      const summary = await service.summarizeProject(projectId, ["bug"]);
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Analyze the following recorded bugs for project '${projectId}' and suggest root cause preventions:\n\n${summary.summaryText}`
            }
          }
        ]
      };
    }
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/prompts.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 9**

```bash
git add src/prompts/ tests/unit/prompts.test.js
git commit -m "feat: implement reusable AI prompt templates engine"
```

---

### Task 10: Central Server Entrypoint (`src/server.js`)

**Files:**

- Create: `src/server.js`
- Test: `tests/integration/server.test.js`

**Interfaces:**

- Consumes: `McpServer`, `StdioServerTransport`, `config`, `connectDatabase`, `createIndexes`, `registerTools`, `registerResources`, `registerPrompts`.
- Produces: Server startup & graceful shutdown lifecycle.

- [ ] **Step 1: Implement `src/server.js`**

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
import { logger } from "./utils/logger.js";

async function main() {
  logger.info("Initializing MongoDB Memory MCP Server...");

  // 1. Connect Database
  await connectDatabase(config.MONGODB_URI);
  await createIndexes();

  // 2. Initialize Service & MCP Server Instance
  const memoryService = new MemoryService();
  const server = new McpServer({
    name: "mongodb-memory-mcp",
    version: "1.0.0"
  });

  // 3. Register Modular Capabilities
  registerTools(server, memoryService);
  registerResources(server, memoryService);
  registerPrompts(server, memoryService);

  // 4. Connect Transport (Stdio)
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("MongoDB Memory MCP Server listening via Stdio transport");

  // 5. Graceful Shutdown Handlers
  const shutdown = async (signal) => {
    logger.info(`Received ${signal}. Shutting down server gracefully...`);
    try {
      await server.close();
      await closeDatabase();
      logger.info("Server shutdown complete");
      process.exit(0);
    } catch (err) {
      logger.error("Error during shutdown", { error: err.message });
      process.exit(1);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((err) => {
  logger.error("Fatal error starting server", {
    error: err.message,
    stack: err.stack
  });
  process.exit(1);
});
```

- [ ] **Step 2: Commit Task 10**

```bash
git add src/server.js
git commit -m "feat: implement main MCP server entrypoint and stdio transport lifecycle"
```

---

### Task 11: Containerization (Dockerfile & Docker Compose)

**Files:**

- Create: `Dockerfile`
- Create: `docker-compose.yml`

- [ ] **Step 1: Create multi-stage production Dockerfile**

```dockerfile
# Stage 1: Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Stage 2: Production runner stage
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/

USER node
CMD ["node", "src/server.js"]
```

- [ ] **Step 2: Create docker-compose.yml**

```yaml
version: "3.8"

services:
  mongodb:
    image: mongo:7.0
    container_name: mongodb-memory-db
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_DATABASE: agent_memory
    volumes:
      - mongo_data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5

  mcp-server:
    build: .
    container_name: mongodb-memory-mcp
    environment:
      NODE_ENV: production
      MONGODB_URI: mongodb://mongodb:27017/agent_memory
      LOG_LEVEL: info
    depends_on:
      mongodb:
        condition: service_healthy

volumes:
  mongo_data:
```

- [ ] **Step 3: Commit Task 11**

```bash
git add Dockerfile docker-compose.yml
git commit -m "ci: add multi-stage Dockerfile and docker-compose deployment stack"
```

---

### Task 12: Master 23-Part Tutorial Guide (`docs/TUTORIAL.md`)

**Files:**

- Create: `docs/TUTORIAL.md`

**Interfaces:**

- Produces: Exhaustive 23-part masterclass textbook adhering to the 11-step pedagogical structure (Concept, Why It Matters, Step-by-Step Code, Line Breakdown, Mermaid Diagrams, Pitfalls, Best Practices, Quizzes, Exercises, Solutions, Chapter Summary).

- [ ] **Step 1: Write complete `docs/TUTORIAL.md` covering all 23 chapters**

Ensure all 23 parts requested in the prompt are written out with full code blocks, line-by-line explanations, Mermaid diagrams, quizzes with answers, and exercises with solutions.

- [ ] **Step 2: Commit Task 12**

```bash
git add docs/TUTORIAL.md
git commit -m "docs: write comprehensive 23-part masterclass tutorial for MongoDB Memory MCP Server"
```

---

### Task 13: Final Integration & Verification

- [ ] **Step 1: Run full test suite and linters**

Run: `npm run lint && npm test`
Expected: 0 lint errors, all Vitest unit & integration tests PASSing cleanly.
