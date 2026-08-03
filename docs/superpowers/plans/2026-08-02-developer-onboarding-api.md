# Developer Onboarding, Project Management & Project-Bound Key API Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement runtime Project Creation, Developer Onboarding, and Project-Bound API Key / JWT Token Management REST APIs (`/api/projects/*`, `/api/developers/*`, `/api/keys/*`) backed by MongoDB collections (`projects`, `developers`, `api_keys`) with dynamic `authMiddleware` project segregation.

**Architecture:** Layered design: Zod Schemas -> Mongo Repositories (`ProjectRepository`, `DeveloperRepository`, `ApiKeyRepository`) -> `DeveloperService` -> Express REST Routes (`src/transports/httpServer.js`) protected by Master Admin API Key (`ADMIN_API_KEY`).

**Tech Stack:** Node.js, Express, MongoDB, Zod, jsonwebtoken, Vitest.

## Global Constraints

- Node.js ES Modules (`"type": "module"`)
- Dynamic API key validation against MongoDB `api_keys` collection
- Strict project segregation binding incoming key's `projectId` to `req.auth.projectId`
- Master Admin API Key protection on `/api/developers/*`, `/api/projects/*`, and `/api/keys/*` endpoints
- Full integration tests verifying key creation, revocation, and project isolation

---

### Task 1: Zod Schemas for Projects, Developers, & API Keys

**Files:**

- Create: `src/schemas/projectSchema.js`
- Create: `src/schemas/developerSchema.js`
- Create: `src/schemas/apiKeySchema.js`
- Test: `tests/unit/managementSchemas.test.js`

- [ ] **Step 1: Write test for management Zod schemas in `tests/unit/managementSchemas.test.js`**

```js
import { describe, it, expect } from "vitest";
import { createProjectSchema } from "../../src/schemas/projectSchema.js";
import { createDeveloperSchema } from "../../src/schemas/developerSchema.js";
import { generateApiKeySchema } from "../../src/schemas/apiKeySchema.js";

describe("Management Schemas", () => {
  it("should validate project creation input", () => {
    const valid = {
      projectId: "crm-app",
      name: "CRM System",
      description: "Customer app",
      ownerDeveloperId: "dev-1"
    };
    expect(createProjectSchema.parse(valid).projectId).toBe("crm-app");
  });

  it("should validate developer registration input", () => {
    const valid = {
      name: "Alice",
      email: "alice@acme.com",
      company: "Acme",
      projects: ["crm-app"]
    };
    expect(createDeveloperSchema.parse(valid).email).toBe("alice@acme.com");
  });

  it("should validate API key generation input", () => {
    const valid = {
      developerId: "dev-1",
      projectId: "crm-app",
      name: "Prod Key"
    };
    expect(generateApiKeySchema.parse(valid).projectId).toBe("crm-app");
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/managementSchemas.test.js`
Expected: FAIL

- [ ] **Step 3: Implement Zod schema files**

Create `src/schemas/projectSchema.js`:

```js
import { z } from "zod";

export const createProjectSchema = z.object({
  projectId: z.string().min(1, "projectId is required").max(50),
  name: z.string().min(1, "name is required").max(100),
  description: z.string().optional().default(""),
  ownerDeveloperId: z.string().optional().default(""),
  tags: z.array(z.string()).optional().default([])
});
```

Create `src/schemas/developerSchema.js`:

```js
import { z } from "zod";

export const createDeveloperSchema = z.object({
  name: z.string().min(1, "name is required").max(100),
  email: z.string().email("invalid email format"),
  company: z.string().optional().default(""),
  projects: z.array(z.string()).optional().default([])
});
```

Create `src/schemas/apiKeySchema.js`:

```js
import { z } from "zod";

export const generateApiKeySchema = z.object({
  developerId: z.string().min(1, "developerId is required"),
  projectId: z.string().min(1, "projectId is required"),
  name: z.string().min(1, "name is required").max(100),
  permissions: z
    .array(z.string())
    .optional()
    .default(["read", "write", "delete"])
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/managementSchemas.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 1**

```bash
git add src/schemas/ tests/unit/managementSchemas.test.js
git commit -m "feat: implement Zod schemas for projects, developers, and API key generation"
```

---

### Task 2: Repositories for Projects, Developers, and API Keys

**Files:**

- Create: `src/repositories/projectRepository.js`
- Create: `src/repositories/developerRepository.js`
- Create: `src/repositories/apiKeyRepository.js`
- Test: `tests/unit/managementRepositories.test.js`

- [ ] **Step 1: Write unit tests for repositories in `tests/unit/managementRepositories.test.js`**

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { ProjectRepository } from "../../src/repositories/projectRepository.js";
import { DeveloperRepository } from "../../src/repositories/developerRepository.js";
import { ApiKeyRepository } from "../../src/repositories/apiKeyRepository.js";

describe("Management Repositories", () => {
  let mongod;
  let projRepo, devRepo, keyRepo;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    projRepo = new ProjectRepository();
    devRepo = new DeveloperRepository();
    keyRepo = new ApiKeyRepository();
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should create and fetch a project", async () => {
    const proj = await projRepo.create({
      projectId: "p-1",
      name: "Project One"
    });
    expect(proj.projectId).toBe("p-1");
    const fetched = await projRepo.findByProjectId("p-1");
    expect(fetched.name).toBe("Project One");
  });

  it("should create and fetch an API key", async () => {
    const keyDoc = await keyRepo.createKey({
      keyId: "k-1",
      key: "mcp_key_test_123",
      developerId: "dev-1",
      projectId: "p-1",
      name: "Test Key"
    });
    expect(keyDoc.keyId).toBe("k-1");
    const fetched = await keyRepo.findByKey("mcp_key_test_123");
    expect(fetched.projectId).toBe("p-1");
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/managementRepositories.test.js`
Expected: FAIL

- [ ] **Step 3: Implement repository modules**

Create `src/repositories/projectRepository.js`:

```js
import { getDatabase } from "../database/index.js";

export class ProjectRepository {
  get collection() {
    return getDatabase().collection("projects");
  }

  async create(data) {
    const doc = {
      ...data,
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await this.collection.insertOne(doc);
    return doc;
  }

  async findByProjectId(projectId) {
    return await this.collection.findOne({ projectId, status: "active" });
  }

  async listProjects({ limit = 50, skip = 0 } = {}) {
    const items = await this.collection
      .find({ status: "active" })
      .skip(skip)
      .limit(limit)
      .toArray();
    const total = await this.collection.countDocuments({ status: "active" });
    return { items, total, limit, skip };
  }
}
```

Create `src/repositories/developerRepository.js`:

```js
import { getDatabase } from "../database/index.js";

export class DeveloperRepository {
  get collection() {
    return getDatabase().collection("developers");
  }

  async create(data) {
    const doc = {
      ...data,
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await this.collection.insertOne(doc);
    return doc;
  }

  async findByDeveloperId(developerId) {
    return await this.collection.findOne({ developerId, status: "active" });
  }

  async findByEmail(email) {
    return await this.collection.findOne({ email, status: "active" });
  }
}
```

Create `src/repositories/apiKeyRepository.js`:

```js
import { getDatabase } from "../database/index.js";

export class ApiKeyRepository {
  get collection() {
    return getDatabase().collection("api_keys");
  }

  async createKey(data) {
    const doc = {
      ...data,
      isRevoked: false,
      lastUsedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await this.collection.insertOne(doc);
    return doc;
  }

  async findByKey(key) {
    return await this.collection.findOne({ key, isRevoked: false });
  }

  async updateLastUsed(keyId) {
    await this.collection.updateOne(
      { keyId },
      { $set: { lastUsedAt: new Date().toISOString() } }
    );
  }

  async revokeKey(keyId) {
    const res = await this.collection.updateOne(
      { keyId },
      { $set: { isRevoked: true, updatedAt: new Date().toISOString() } }
    );
    return res.modifiedCount > 0;
  }

  async listByDeveloperId(developerId) {
    return await this.collection
      .find({ developerId, isRevoked: false })
      .toArray();
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/managementRepositories.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 2**

```bash
git add src/repositories/ tests/unit/managementRepositories.test.js
git commit -m "feat: implement MongoDB repositories for projects, developers, and project-bound API keys"
```

---

### Task 3: Developer & Project Management Service (`src/services/developerService.js`)

**Files:**

- Create: `src/services/developerService.js`
- Test: `tests/unit/developerService.test.js`

- [ ] **Step 1: Write test for DeveloperService in `tests/unit/developerService.test.js`**

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { DeveloperService } from "../../src/services/developerService.js";

describe("DeveloperService", () => {
  let mongod;
  let service;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    service = new DeveloperService();
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should create project, developer, and generate project-bound API key", async () => {
    const proj = await service.createProject({
      projectId: "crm-app",
      name: "CRM App"
    });
    expect(proj.projectId).toBe("crm-app");

    const dev = await service.registerDeveloper({
      name: "Bob",
      email: "bob@acme.com",
      projects: ["crm-app"]
    });
    expect(dev.developerId).toBeDefined();

    const key = await service.generateProjectApiKey({
      developerId: dev.developerId,
      projectId: "crm-app",
      name: "Prod Key"
    });
    expect(key.apiKey).toContain("mcp_key_proj_crm-app");
    expect(key.projectId).toBe("crm-app");
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/unit/developerService.test.js`
Expected: FAIL

- [ ] **Step 3: Implement `src/services/developerService.js`**

```js
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { ProjectRepository } from "../repositories/projectRepository.js";
import { DeveloperRepository } from "../repositories/developerRepository.js";
import { ApiKeyRepository } from "../repositories/apiKeyRepository.js";
import { createProjectSchema } from "../schemas/projectSchema.js";
import { createDeveloperSchema } from "../schemas/developerSchema.js";
import { generateApiKeySchema } from "../schemas/apiKeySchema.js";
import { config } from "../config/index.js";
import { ValidationError, NotFoundError } from "../utils/errors.js";

export class DeveloperService {
  constructor(
    projectRepo = new ProjectRepository(),
    developerRepo = new DeveloperRepository(),
    apiKeyRepo = new ApiKeyRepository()
  ) {
    this.projectRepo = projectRepo;
    this.developerRepo = developerRepo;
    this.apiKeyRepo = apiKeyRepo;
  }

  async createProject(input) {
    const validated = createProjectSchema.parse(input);
    const existing = await this.projectRepo.findByProjectId(
      validated.projectId
    );
    if (existing) {
      throw new ValidationError(
        `Project with ID '${validated.projectId}' already exists`
      );
    }
    return await this.projectRepo.create(validated);
  }

  async listProjects(params) {
    return await this.projectRepo.listProjects(params);
  }

  async getProject(projectId) {
    const proj = await this.projectRepo.findByProjectId(projectId);
    if (!proj) throw new NotFoundError(`Project '${projectId}' not found`);
    return proj;
  }

  async registerDeveloper(input) {
    const validated = createDeveloperSchema.parse(input);
    const existing = await this.developerRepo.findByEmail(validated.email);
    if (existing) {
      throw new ValidationError(
        `Developer with email '${validated.email}' already exists`
      );
    }
    const developerId = `dev_${crypto.randomBytes(8).toString("hex")}`;
    return await this.developerRepo.create({ developerId, ...validated });
  }

  async generateProjectApiKey(input) {
    const validated = generateApiKeySchema.parse(input);
    const developer = await this.developerRepo.findByDeveloperId(
      validated.developerId
    );
    if (!developer)
      throw new NotFoundError(`Developer '${validated.developerId}' not found`);

    const keyId = `key_${crypto.randomBytes(8).toString("hex")}`;
    const rawKey = `mcp_key_proj_${validated.projectId}_${crypto.randomBytes(24).toString("hex")}`;

    const keyDoc = await this.apiKeyRepo.createKey({
      keyId,
      key: rawKey,
      developerId: validated.developerId,
      projectId: validated.projectId,
      name: validated.name,
      permissions: validated.permissions
    });

    return {
      keyId: keyDoc.keyId,
      apiKey: keyDoc.key,
      projectId: keyDoc.projectId,
      developerId: keyDoc.developerId,
      name: keyDoc.name,
      createdAt: keyDoc.createdAt
    };
  }

  async generateProjectJwtToken({
    developerId,
    projectId,
    role = "developer",
    expiresIn = "30d"
  }) {
    const developer = await this.developerRepo.findByDeveloperId(developerId);
    if (!developer)
      throw new NotFoundError(`Developer '${developerId}' not found`);

    const payload = {
      developerId,
      projectId,
      role,
      company: developer.company
    };

    const token = jwt.sign(payload, config.JWT_SECRET, { expiresIn });
    return { token, payload, expiresIn };
  }

  async revokeApiKey(keyId) {
    const success = await this.apiKeyRepo.revokeKey(keyId);
    if (!success)
      throw new NotFoundError(
        `API key '${keyId}' not found or already revoked`
      );
    return { success: true, message: "API key revoked successfully", keyId };
  }

  async getDeveloperProfile(developerId) {
    const developer = await this.developerRepo.findByDeveloperId(developerId);
    if (!developer)
      throw new NotFoundError(`Developer '${developerId}' not found`);
    const activeKeys = await this.apiKeyRepo.listByDeveloperId(developerId);
    return { developer, activeKeys };
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/developerService.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 3**

```bash
git add src/services/developerService.js tests/unit/developerService.test.js
git commit -m "feat: implement DeveloperService for projects, developer onboarding, and project-bound keys"
```

---

### Task 4: Dynamic Auth Middleware Integration for Project-Bound Keys

**Files:**

- Modify: `src/middleware/authMiddleware.js`
- Test: `tests/unit/authMiddleware.test.js`

- [ ] **Step 1: Update `src/middleware/authMiddleware.js` to dynamically look up project keys in MongoDB `api_keys` collection**

Update `src/middleware/authMiddleware.js`:

```js
import jwt from "jsonwebtoken";
import { ApiKeyRepository } from "../repositories/apiKeyRepository.js";

export function createAuthMiddleware({
  apiKey,
  jwtSecret,
  enabled = true,
  apiKeyRepo = new ApiKeyRepository()
}) {
  return async (req, res, next) => {
    if (!enabled) {
      req.auth = { type: "anonymous" };
      return next();
    }

    const authHeader = req.headers["authorization"] || "";
    const customApiKey = req.headers["x-api-key"] || "";
    const extractedKey =
      customApiKey ||
      (authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "");

    // 1. Check Master Admin API Key
    if (extractedKey === apiKey) {
      req.auth = { type: "admin_api_key", role: "admin" };
      return next();
    }

    // 2. Dynamic Lookup in MongoDB api_keys Collection
    if (extractedKey) {
      try {
        const dbKeyDoc = await apiKeyRepo.findByKey(extractedKey);
        if (dbKeyDoc) {
          await apiKeyRepo.updateLastUsed(dbKeyDoc.keyId);
          req.auth = {
            type: "project_api_key",
            developerId: dbKeyDoc.developerId,
            projectId: dbKeyDoc.projectId,
            permissions: dbKeyDoc.permissions
          };
          return next();
        }
      } catch (_err) {
        // Fallthrough to JWT check if DB lookup fails
      }
    }

    // 3. Validate Bearer JWT Token
    if (authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      try {
        const decoded = jwt.verify(token, jwtSecret);
        req.auth = decoded;
        return next();
      } catch (err) {
        return res.status(403).json({
          error: "Forbidden: Invalid or expired token",
          message: err.message
        });
      }
    }

    return res.status(401).json({
      error: "Unauthorized",
      message:
        "Missing authentication credentials. Provide valid project API key or JWT token."
    });
  };
}
```

- [ ] **Step 2: Run test to verify it passes**

Run: `npx vitest run tests/unit/authMiddleware.test.js`
Expected: PASS

- [ ] **Step 3: Commit Task 4**

```bash
git add src/middleware/authMiddleware.js tests/unit/authMiddleware.test.js
git commit -m "feat: enable dynamic MongoDB project API key lookup and project scope binding in authMiddleware"
```

---

### Task 5: Express REST API Endpoints (`src/transports/httpServer.js`)

**Files:**

- Modify: `src/transports/httpServer.js`
- Test: `tests/integration/developerApi.test.js`

- [ ] **Step 1: Write integration test for Management APIs in `tests/integration/developerApi.test.js`**

```js
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, closeDatabase } from "../../src/database/index.js";
import { MemoryService } from "../../src/services/memoryService.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createHttpServer } from "../../src/transports/httpServer.js";

describe("Developer Onboarding & Project REST APIs", () => {
  let mongod;
  let serverInstance;
  const apiKey = "admin_master_key_secret_99";

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    const service = new MemoryService();
    const mcpServer = new McpServer({ name: "test-mcp", version: "1.0.0" });
    const app = createHttpServer({
      mcpServer,
      service,
      apiKey,
      jwtSecret: "test_secret_32_chars_long_min",
      enableAuth: true
    });
    serverInstance = app.listen(0);
  });

  afterAll(async () => {
    if (serverInstance) await new Promise((r) => serverInstance.close(r));
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should create a project and register a developer via REST API", async () => {
    const address = serverInstance.address();

    // 1. Create Project
    const projRes = await fetch(
      `http://localhost:${address.port}/api/projects/create`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-API-Key": apiKey
        },
        body: JSON.stringify({ projectId: "crm-app", name: "CRM App" })
      }
    );
    expect(projRes.status).toBe(201);

    // 2. Register Developer
    const devRes = await fetch(
      `http://localhost:${address.port}/api/developers/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-API-Key": apiKey
        },
        body: JSON.stringify({
          name: "Alice",
          email: "alice@acme.com",
          projects: ["crm-app"]
        })
      }
    );
    const dev = await devRes.json();
    expect(devRes.status).toBe(201);

    // 3. Generate Project API Key
    const keyRes = await fetch(
      `http://localhost:${address.port}/api/keys/generate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-API-Key": apiKey
        },
        body: JSON.stringify({
          developerId: dev.developerId,
          projectId: "crm-app",
          name: "Prod Key"
        })
      }
    );
    const keyJson = await keyRes.json();
    expect(keyRes.status).toBe(201);
    expect(keyJson.apiKey).toContain("mcp_key_proj_crm-app");
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/integration/developerApi.test.js`
Expected: FAIL

- [ ] **Step 3: Mount REST API endpoints in `src/transports/httpServer.js`**

Update `src/transports/httpServer.js`:

```js
import { DeveloperService } from "../services/developerService.js";

// Inside createHttpServer:
const devService = new DeveloperService();

// Master Admin Auth Middleware for Management APIs
const adminAuthMiddleware = (req, res, next) => {
  const adminKey =
    req.headers["x-admin-api-key"] || req.headers["x-api-key"] || "";
  const authHeader = req.headers["authorization"] || "";
  const extracted =
    adminKey || (authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "");

  if (enableAuth && extracted !== apiKey) {
    return res
      .status(401)
      .json({ error: "Unauthorized", message: "Invalid Master Admin API Key" });
  }
  next();
};

// Project APIs
app.post("/api/projects/create", adminAuthMiddleware, async (req, res) => {
  try {
    const proj = await devService.createProject(req.body);
    res.status(201).json(proj);
  } catch (err) {
    res.status(err.statusCode || 400).json({ error: err.message });
  }
});

app.get("/api/projects", adminAuthMiddleware, async (req, res) => {
  const list = await devService.listProjects(req.query);
  res.json(list);
});

app.get("/api/projects/:id", adminAuthMiddleware, async (req, res) => {
  try {
    const proj = await devService.getProject(req.params.id);
    res.json(proj);
  } catch (err) {
    res.status(err.statusCode || 404).json({ error: err.message });
  }
});

// Developer & Key APIs
app.post("/api/developers/register", adminAuthMiddleware, async (req, res) => {
  try {
    const dev = await devService.registerDeveloper(req.body);
    res.status(201).json(dev);
  } catch (err) {
    res.status(err.statusCode || 400).json({ error: err.message });
  }
});

app.post("/api/keys/generate", adminAuthMiddleware, async (req, res) => {
  try {
    const key = await devService.generateProjectApiKey(req.body);
    res.status(201).json(key);
  } catch (err) {
    res.status(err.statusCode || 400).json({ error: err.message });
  }
});

app.post("/api/tokens/generate", adminAuthMiddleware, async (req, res) => {
  try {
    const token = await devService.generateProjectJwtToken(req.body);
    res.status(201).json(token);
  } catch (err) {
    res.status(err.statusCode || 400).json({ error: err.message });
  }
});

app.post("/api/keys/revoke", adminAuthMiddleware, async (req, res) => {
  try {
    const result = await devService.revokeApiKey(req.body.keyId);
    res.json(result);
  } catch (err) {
    res.status(err.statusCode || 400).json({ error: err.message });
  }
});

app.get("/api/developers/:id", adminAuthMiddleware, async (req, res) => {
  try {
    const profile = await devService.getDeveloperProfile(req.params.id);
    res.json(profile);
  } catch (err) {
    res.status(err.statusCode || 404).json({ error: err.message });
  }
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/integration/developerApi.test.js`
Expected: PASS

- [ ] **Step 5: Commit Task 5**

```bash
git add src/transports/httpServer.js tests/integration/developerApi.test.js
git commit -m "feat: mount project management, developer onboarding, and key management REST APIs"
```

---

### Task 6: Postman & Documentation Updates

**Files:**

- Modify: `src/utils/postmanGenerator.js`
- Modify: `docs/USER_GUIDE.md`

- [ ] **Step 1: Add "Project & Developer Management (7)" folder to `src/utils/postmanGenerator.js`**

- [ ] **Step 2: Update `docs/USER_GUIDE.md` with complete Project & Developer REST API guide**

- [ ] **Step 3: Commit Task 6**

```bash
git add src/utils/postmanGenerator.js docs/USER_GUIDE.md
git commit -m "docs: add Project & Developer management endpoints to Postman generator and User Guide"
```

---

### Task 7: Final Verification

- [ ] **Step 1: Run full test suite and linters**

Run: `npm run lint && npm test`
Expected: 0 lint errors, 100% tests passing.
