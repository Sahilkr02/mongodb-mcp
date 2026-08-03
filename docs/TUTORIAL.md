# MongoDB Memory MCP Server: The Complete Masterclass

## Part 1 -- What is MCP?

### 1. Concept Explanation

The Model Context Protocol (MCP) is a standardized way for LLMs to interface with external tools, resources, and prompts using JSON-RPC. It bridges the gap between static language models and dynamic, real-world data and capabilities. It supports multiple transports, notably standard input/output (Stdio) for local execution and HTTP/SSE for remote, stateless communication.

### 2. Why It Matters

MCP allows building standardized servers that any compatible client (like Claude Desktop) can connect to, offering a uniform experience instead of custom REST/GraphQL integrations. Supporting HTTP/SSE allows deploying servers securely across networks rather than strictly on the user's local machine.

### 3. Step-by-Step Code

```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
const server = new Server(
  { name: "my-mcp", version: "1.0.0" },
  { capabilities: {} }
);
```

### 4. Line-by-Line Breakdown

- We import `Server` from the MCP SDK.
- We initialize it with server metadata and supported capabilities.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  Client[MCP Client] <-->|JSON-RPC via Stdio or HTTP/SSE| Server[MCP Server];
```

### 6. Common Mistakes & Pitfalls

- Confusing MCP Tools with traditional Function Calling mechanisms (MCP is higher-level).
- Forgetting to specify capabilities in server initialization.
- Assuming Stdio is the only transport; HTTP/SSE is essential for networked setups.

### 7. Best Practices

- Define clear schemas for all tools.
- Implement the mandatory `server/discover` RPC to expose server capabilities.
- Use robust error handling to return meaningful JSON-RPC errors.
- Design for stateless authentication when using HTTP/SSE.

### 8. Interactive Quiz

**Q:** Which protocol does MCP use under the hood?
_Answer:_ JSON-RPC.

### 9. Practical Exercises

- Initialize a basic MCP Server object and log it.

### 10. Exercise Solutions

```typescript
const server = new Server(
  { name: "test", version: "1.0" },
  { capabilities: {} }
);
console.log(server);
```

### 11. Chapter Summary

MCP standardizes LLM access to external systems via JSON-RPC, providing Tools, Resources, and Prompts in a unified framework over transports like Stdio and HTTP/SSE.

## Part 2 -- Project Overview & System Architecture

### 1. Concept Explanation

Our MongoDB Memory MCP Server architecture comprises an entry point, transport layer, tool registry, service layer, and database repository, following a layered architecture.

### 2. Why It Matters

A layered architecture ensures separation of concerns, making the server easier to test, maintain, and scale.

### 3. Step-by-Step Code

```typescript
// architecture mock
export class ServerApp {
  constructor(
    private mcpServer: Server,
    private dbService: DbService
  ) {}
  start() {
    this.mcpServer.connect();
  }
}
```

### 4. Line-by-Line Breakdown

- The `ServerApp` takes dependencies via constructor (dependency injection).
- `start()` initiates the MCP connection.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  Entry --> Transport;
  Transport --> Tools;
  Tools --> ServiceLayer;
  ServiceLayer --> RepositoryLayer;
  RepositoryLayer --> MongoDB;
```

### 6. Common Mistakes & Pitfalls

- Tightly coupling the MCP transport logic with database operations.

### 7. Best Practices

- Enforce strict boundaries between layers.
- Use dependency injection.

### 8. Interactive Quiz

**Q:** What is the primary benefit of the repository layer?
_Answer:_ It abstracts database-specific queries from business logic.

### 9. Practical Exercises

- Sketch out the folder structure for the layered architecture.

### 10. Exercise Solutions

- `src/server`, `src/services`, `src/repositories`, `src/models`.

### 11. Chapter Summary

A structured system architecture guarantees maintainability and clear data flow in the MCP Server.

## Part 3 -- Environment Setup

### 1. Concept Explanation

Setting up Node.js, TypeScript, and MongoDB is the first step. This involves initializing `package.json`, configuring `tsconfig.json`, and setting up ESLint/Prettier.

### 2. Why It Matters

A solid foundation prevents "works on my machine" issues and ensures type safety.

### 3. Step-by-Step Code

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "moduleResolution": "NodeNext",
    "strict": true
  }
}
```

### 4. Line-by-Line Breakdown

- `target`: Compiles to modern JS.
- `moduleResolution`: Supports modern Node modules.
- `strict`: Enables rigorous type checking.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  TypeScript -->|TSC| JavaScript -->|Node| Execution;
```

### 6. Common Mistakes & Pitfalls

- Not using `NodeNext` module resolution, causing ESM import issues.

### 7. Best Practices

- Always use strict mode in TypeScript.
- Pin dependency versions in `package.json`.

### 8. Interactive Quiz

**Q:** Why use `ES2022` target?
_Answer:_ It supports modern language features natively available in current Node versions.

### 9. Practical Exercises

- Initialize a Node project and install TypeScript.

### 10. Exercise Solutions

`npm init -y && npm install typescript @types/node -D && npx tsc --init`

### 11. Chapter Summary

Proper environment setup ensures a smooth development lifecycle with robust typing.

## Part 4 -- Production Folder Structure

### 1. Concept Explanation

Organizing files into logical directories (`src/tools`, `src/services`, `src/db`, `tests/`) prepares the project for production scaling.

### 2. Why It Matters

It prevents monolithic, unnavigable files as the project grows.

### 3. Step-by-Step Code

```bash
mkdir -p src/{tools,services,db,models,utils} tests
touch src/index.ts
```

### 4. Line-by-Line Breakdown

- `mkdir -p`: Creates parent directories as needed.
- `touch`: Creates the main entry file.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  src --> tools;
  src --> services;
  src --> db;
  src --> index.ts;
```

### 6. Common Mistakes & Pitfalls

- Putting everything in `index.ts`.

### 7. Best Practices

- Group by feature or architectural layer.
- Keep `index.ts` strictly for bootstrapping.

### 8. Interactive Quiz

**Q:** What goes in the `db` folder?
_Answer:_ Connection logic and repositories.

### 9. Practical Exercises

- Create the folder structure and add a `README.md` to each explaining its purpose.

### 10. Exercise Solutions

Execute the bash commands and write markdown files documenting the architectural layers.

### 11. Chapter Summary

A well-thought-out folder structure is a prerequisite for production-grade codebases.

## Part 5 -- First MCP Server

### 1. Concept Explanation

Bootstrapping the server with the StdioServerTransport to allow standard input/output communication with clients.

### 2. Why It Matters

Stdio is the primary transport for local MCP tools. Without it, clients cannot connect.

### 3. Step-by-Step Code

```typescript
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
const transport = new StdioServerTransport();
await server.connect(transport);
```

### 4. Line-by-Line Breakdown

- We import the stdio transport.
- We instantiate it and connect the server.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  Server -->|connect| StdioTransport;
  StdioTransport -->|pipes| Client;
```

### 6. Common Mistakes & Pitfalls

- Using `console.log` for debugging (it corrupts stdio IPC). Use `console.error`.

### 7. Best Practices

- Always route logs to stderr.
- Gracefully handle termination signals (SIGINT).

### 8. Interactive Quiz

**Q:** Why shouldn't you use `console.log` in an stdio MCP server?
_Answer:_ It interferes with JSON-RPC messaging over stdout.

### 9. Practical Exercises

- Write a basic server that connects and listens for SIGINT.

### 10. Exercise Solutions

```typescript
process.on("SIGINT", async () => {
  await server.close();
  process.exit(0);
});
```

### 11. Chapter Summary

Initializing the server over Stdio sets up the communication channel for the client.

## Part 6 -- MongoDB Connection & Connection Pooling

### 1. Concept Explanation

Using the native MongoDB Node.js driver to connect to the database and configuring a connection pool.

### 2. Why It Matters

Connection pooling reuses database connections, significantly improving latency and resource usage.

### 3. Step-by-Step Code

```typescript
import { MongoClient } from "mongodb";
const client = new MongoClient(uri, { maxPoolSize: 50 });
await client.connect();
```

### 4. Line-by-Line Breakdown

- We import `MongoClient`.
- We initialize it with `maxPoolSize` to manage concurrency.
- We connect asynchronously.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  App -->|Request| Pool[Connection Pool];
  Pool -->|Active Conn| DB[MongoDB Atlas];
```

### 6. Common Mistakes & Pitfalls

- Creating a new `MongoClient` per request.

### 7. Best Practices

- Maintain a single, globally accessible client instance.
- Handle connection lost events.

### 8. Interactive Quiz

**Q:** What is the default `maxPoolSize` if not specified?
_Answer:_ Usually 100 in the Node driver.

### 9. Practical Exercises

- Write a singleton class for MongoDB connection management.

### 10. Exercise Solutions

```typescript
class MongoManager {
  static client: MongoClient;
  static async connect() {
    /* init */
  }
}
```

### 11. Chapter Summary

Efficient database connections are crucial for the high-throughput nature of LLM memory access.

## Part 7 -- Memory Schema & Indexing Strategy

### 1. Concept Explanation

Designing the schema for episodic and semantic memory, and applying indexes to optimize search queries.

### 2. Why It Matters

Without indexes, MongoDB performs full collection scans, leading to O(n) complexity and slow response times.

### 3. Step-by-Step Code

```typescript
await db.collection("memories").createIndex({ tags: 1 });
await db.collection("memories").createIndex({ content: "text" });
```

### 4. Line-by-Line Breakdown

- We create a standard ascending index on `tags`.
- We create a text index on `content` for keyword search.

### 5. Mermaid Diagrams

```mermaid
erDiagram
  MEMORY {
    ObjectId _id
    string content
    array tags
    date createdAt
  }
```

### 6. Common Mistakes & Pitfalls

- Creating too many indexes, which slows down write operations.

### 7. Best Practices

- Profile queries and only add indexes that are actively used.
- Use compound indexes for multi-field queries.

### 8. Interactive Quiz

**Q:** Which index type is best for simple keyword matching?
_Answer:_ Text index.

### 9. Practical Exercises

- Create an initialization script that builds necessary indexes on startup.

### 10. Exercise Solutions

Use `db.collection.createIndexes([ ... ])` inside an `initDb()` function.

### 11. Chapter Summary

Optimal schema and indexing strategies form the bedrock of fast memory retrieval.

## Part 8 -- Repository Layer Pattern

### 1. Concept Explanation

The repository layer encapsulates the code that interacts directly with MongoDB, exposing a clean API to the rest of the application.

### 2. Why It Matters

It isolates database logic, making it easier to mock during tests and swap out database implementations if necessary.

### 3. Step-by-Step Code

```typescript
export class MemoryRepository {
  constructor(private db: Db) {}
  async insertMemory(data: Memory) {
    return this.db.collection("memories").insertOne(data);
  }
}
```

### 4. Line-by-Line Breakdown

- The class receives the DB instance.
- It exposes domain-specific methods like `insertMemory`.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  Service --> Repository;
  Repository --> MongoDBDriver;
```

### 6. Common Mistakes & Pitfalls

- Leaking MongoDB-specific types (like `ObjectId`) into the service or tool layers.

### 7. Best Practices

- Map database documents to pure domain objects before returning them.

### 8. Interactive Quiz

**Q:** Should the repository layer validate business rules?
_Answer:_ No, that is the responsibility of the service layer.

### 9. Practical Exercises

- Implement a `findMemoriesByTag` method in the repository.

### 10. Exercise Solutions

```typescript
async findByTag(tag: string) { return this.db.collection("memories").find({ tags: tag }).toArray(); }
```

### 11. Chapter Summary

Repositories organize database operations and promote a clean, testable architecture.

## Part 9 -- Service Layer & Business Validation

### 1. Concept Explanation

The service layer contains the core business logic, orchestrating repositories and validating complex rules before data changes.

### 2. Why It Matters

It prevents the tool registry from becoming bloated with business logic and ensures consistent rule enforcement.

### 3. Step-by-Step Code

```typescript
export class MemoryService {
  constructor(private repo: MemoryRepository) {}
  async add(memory: Memory) {
    if (!memory.content) throw new Error("Content required");
    return this.repo.insertMemory(memory);
  }
}
```

### 4. Line-by-Line Breakdown

- Validates that `content` is present.
- Delegates insertion to the repository layer.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  ToolHandler --> Service;
  Service --> Validation;
  Service --> Repository;
```

### 6. Common Mistakes & Pitfalls

- Putting database queries directly in the service layer.

### 7. Best Practices

- Use custom error classes for validation failures.
- Keep services stateless.

### 8. Interactive Quiz

**Q:** Where should a rule like "maximum tags per memory is 5" be enforced?
_Answer:_ The Service Layer.

### 9. Practical Exercises

- Add maximum tag validation to the `MemoryService`.

### 10. Exercise Solutions

```typescript
if (memory.tags && memory.tags.length > 5) throw new Error("Too many tags");
```

### 11. Chapter Summary

The Service Layer acts as the brain of the application, ensuring data integrity.

## Part 10 -- MCP Tools

### 1. Concept Explanation

Defining and exposing the 15 MCP tools (like add_memory, search_memory, etc.) using JSON-RPC formats and Zod schemas for validation.

### 2. Why It Matters

Tools are how the LLM actively modifies or searches the knowledge graph. Zod ensures the LLM provides valid arguments.

### 3. Step-by-Step Code

```typescript
server.setRequestHandler(CallToolRequestSchema, async (req) => {
  if (req.params.name === "add_memory") {
    // handle logic
    return {
      content: [{ type: "text", text: "Added" }],
      resultType: "complete"
    };
  }
});
```

### 4. Line-by-Line Breakdown

- We set a request handler for tool calls.
- We switch on `req.params.name` to route to the correct service method.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  LLM -->|CallTool| RequestHandler;
  RequestHandler --> ZodValidation;
  ZodValidation --> ServiceLogic;
```

### 6. Common Mistakes & Pitfalls

- Returning incorrectly formatted tool responses (must match MCP protocol).

### 7. Best Practices

- Automatically infer TypeScript types from Zod schemas to ensure type safety.
- Sort tools in deterministic alphabetical order to comply with the 2026-07-28 specification.

### 8. Interactive Quiz

**Q:** What schema library is highly recommended for MCP tool argument validation?
_Answer:_ Zod.

### 9. Practical Exercises

- Define a Zod schema for the `update_memory` tool.

### 10. Exercise Solutions

```typescript
const UpdateSchema = z.object({
  id: z.string(),
  content: z.string().optional()
});
```

### 11. Chapter Summary

Tools are the actionable interface for the LLM; strict validation prevents malformed data entries.

## Part 11 -- Dynamic Resources & MIME Types

### 1. Concept Explanation

Exposing data as Resources (like URIs `memory://graph/all`) that clients can read. Setting appropriate MIME types (e.g., `application/json`).

### 2. Why It Matters

Resources let LLMs passively read context without invoking active tools.

### 3. Step-by-Step Code

```typescript
server.setRequestHandler(ReadResourceRequestSchema, async (req) => {
  if (req.params.uri === "memory://stats") {
    return {
      contents: [
        { uri: req.params.uri, mimeType: "application/json", text: "{}" }
      ],
      resultType: "complete",
      ttlMs: 300000,
      cacheScope: "project"
    };
  }
});
```

### 4. Line-by-Line Breakdown

- Handles `ReadResourceRequestSchema`.
- Matches the URI and returns the formatted resource.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  Client -->|ReadResource| Server;
  Server -->|Returns File/Data| Client;
```

### 6. Common Mistakes & Pitfalls

- Not returning the `mimeType`, which confuses some clients.

### 7. Best Practices

- Use dynamic URI templates for parameterized resources.

### 8. Interactive Quiz

**Q:** What is the difference between a Tool and a Resource?
_Answer:_ Tools represent actions; Resources represent readable data.

### 9. Practical Exercises

- Create a resource that returns the server status.

### 10. Exercise Solutions

Return `{ status: "ok", uptime: process.uptime() }` as a JSON string.

### 11. Chapter Summary

Dynamic Resources enrich the LLM's context effortlessly.

## Part 12 -- Prompt Templates Engine

### 1. Concept Explanation

Exposing Prompts via MCP to provide structured conversation starters or analysis templates to the LLM.

### 2. Why It Matters

Prompts guide the LLM's behavior and can dramatically improve output quality.

### 3. Step-by-Step Code

```typescript
server.setRequestHandler(GetPromptRequestSchema, async (req) => {
  return {
    description: "Summarize memory",
    messages: [
      { role: "user", content: { type: "text", text: "Summarize everything." } }
    ]
  };
});
```

### 4. Line-by-Line Breakdown

- We respond to the GetPrompt request with a structured message array.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  Client -->|GetPrompt| Server;
  Server -->|Prompt Template| Client;
```

### 6. Common Mistakes & Pitfalls

- Creating overly complex templates that consume too much context window.

### 7. Best Practices

- Parameterize prompts to make them reusable.

### 8. Interactive Quiz

**Q:** Can prompts include arguments?
_Answer:_ Yes, MCP Prompts can define expected arguments.

### 9. Practical Exercises

- Implement a prompt that takes a `topic` argument.

### 10. Exercise Solutions

Use the argument in the returned message: `"Summarize memories about " + args.topic`.

### 11. Chapter Summary

The Prompts engine allows developers to share predefined LLM workflows natively.

## Part 13 -- Text, Tag, & Recency Search Optimization

### 1. Concept Explanation

Implementing sophisticated MongoDB queries that combine text search, tag filtering, and chronological sorting (recency).

### 2. Why It Matters

Provides the LLM with highly relevant context, filtering out noise.

### 3. Step-by-Step Code

```typescript
const cursor = db
  .collection("memories")
  .find({ $text: { $search: query }, tags: { $in: tags } })
  .sort({ createdAt: -1 });
```

### 4. Line-by-Line Breakdown

- Combines `$text` search and tag filtering.
- Sorts by `createdAt` descending for recency.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  Query --> FilterTags;
  FilterTags --> TextSearch;
  TextSearch --> SortRecency;
```

### 6. Common Mistakes & Pitfalls

- Forgetting to create the `$text` index, causing queries to fail.

### 7. Best Practices

- Limit the number of returned results to save tokens.

### 8. Interactive Quiz

**Q:** Which operator is used for full-text search in MongoDB?
_Answer:_ `$text`.

### 9. Practical Exercises

- Write a query that finds memories created in the last 7 days.

### 10. Exercise Solutions

`{ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }`

### 11. Chapter Summary

Optimized query pipelines are essential for accurate and fast memory retrieval.

## Part 14 -- Semantic Search & MongoDB Atlas Vector Search

### 1. Concept Explanation

Using vector embeddings to perform semantic similarity search via MongoDB Atlas Vector Search.

### 2. Why It Matters

Text search fails on synonyms; semantic search understands meaning and intent.

### 3. Step-by-Step Code

```typescript
const results = await db
  .collection("memories")
  .aggregate([
    {
      $vectorSearch: {
        queryVector: embedding,
        path: "embedding",
        numCandidates: 100,
        limit: 10
      }
    }
  ])
  .toArray();
```

### 4. Line-by-Line Breakdown

- `$vectorSearch` runs an ANN search on the `embedding` field.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  Text -->|Embed| Vector;
  Vector -->|Vector Search| Atlas;
```

### 6. Common Mistakes & Pitfalls

- Not configuring the Vector Search index in the Atlas UI/CLI.

### 7. Best Practices

- Use high-quality embedding models like OpenAI `text-embedding-3-small`.

### 8. Interactive Quiz

**Q:** What does ANN stand for in vector search?
_Answer:_ Approximate Nearest Neighbor.

### 9. Practical Exercises

- Generate a mock embedding and query it.

### 10. Exercise Solutions

Use an array of floats `[0.1, 0.2, ...]` to test the query pipeline.

### 11. Chapter Summary

Vector search bridges the gap between exact keyword matches and true meaning comprehension.

## Part 15 -- Structured Logging & Correlation IDs

### 1. Concept Explanation

Implementing Pino or Winston to output JSON logs, injecting correlation IDs to trace requests across systems.

### 2. Why It Matters

Debugging asynchronous LLM tool calls is difficult without traceable logs.

### 3. Step-by-Step Code

```typescript
import pino from "pino";
const logger = pino({ level: "info" });
logger.info({ reqId: "123", msg: "Operation started" });
```

### 4. Line-by-Line Breakdown

- Initializes Pino logger.
- Logs structured data including a trace ID.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  Request --> Middleware;
  Middleware -->|Generate ID| Logger;
  Logger --> Output;
```

### 6. Common Mistakes & Pitfalls

- Using plain text logging in production.

### 7. Best Practices

- Log to `stderr` to avoid corrupting MCP Stdio communication.

### 8. Interactive Quiz

**Q:** Why use JSON for logs?
_Answer:_ It is easily parsable by log ingestion systems like Datadog or ELK.

### 9. Practical Exercises

- Set up Pino to log only to stderr.

### 10. Exercise Solutions

`const logger = pino(pino.destination(2)); // 2 is stderr`

### 11. Chapter Summary

Structured logging provides vital observability into the MCP server's operations.

## Part 16 -- Centralized Error Handling

### 1. Concept Explanation

Creating a global error handler that catches exceptions and maps them to standardized JSON-RPC error codes.

### 2. Why It Matters

Prevents the server from crashing on unhandled promise rejections and gives the LLM clear feedback.

### 3. Step-by-Step Code

```typescript
try {
  // logic
} catch (error) {
  // Using renumbered error codes (e.g., -32020, -32021, -32022)
  throw new McpError(-32020, error.message);
}
```

### 4. Line-by-Line Breakdown

- Catches any error and wraps it in an SDK-provided `McpError`.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  ServiceError --> CatchBlock;
  CatchBlock --> McpError;
  McpError --> Client;
```

### 6. Common Mistakes & Pitfalls

- Leaking sensitive database error messages to the client.

### 7. Best Practices

- Sanitize error messages before sending them to the LLM.

### 8. Interactive Quiz

**Q:** What is the renumbered error code for Invalid Params?
_Answer:_ `-32602`.

### 9. Practical Exercises

- Write a middleware that sanitizes MongoDB connection errors.

### 10. Exercise Solutions

Check if error is `MongoError`, and if so, return a generic "Database Error".

### 11. Chapter Summary

Centralized error handling creates a resilient system that degrades gracefully.

## Part 17 -- Security: Stateless Authentication, Authorization & Injection Defense

### 1. Concept Explanation

Securing the server over HTTP/SSE requires stateless authentication (API Keys, JWTs), proper CORS configuration, and defense against NoSQL and prompt injections.

### 2. Why It Matters

Exposing an MCP server over HTTP means anyone could connect. Dual authentication ensures only authorized clients can access tools. Furthermore, sanitizing inputs protects against an LLM tricked into running destructive database commands.

### 3. Step-by-Step Code

```typescript
import sanitize from "mongo-sanitize";
// Dual Auth Middleware with streamable HTTP headers
app.use((req, res, next) => {
  const mcpMethod = req.headers["mcp-method"];
  const mcpName = req.headers["mcp-name"];
  const token = req.headers.authorization?.split(" ")[1];
  const apiKey = req.headers["x-api-key"];
  if (!verifyJwt(token) && !verifyApiKey(apiKey)) {
    return res.status(401).send("Unauthorized");
  }
  next();
});
const safeQuery = sanitize(req.body.query);
```

### 4. Line-by-Line Breakdown

- We intercept HTTP requests to check for JWTs or API keys.
- If neither is valid, we reject the connection.
- `mongo-sanitize` strips keys starting with `$` that might alter query behavior.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  Client -->|Auth Header| AuthMiddleware;
  AuthMiddleware -->|Valid| Sanitizer;
  Sanitizer -->|Safe Query| MongoDB;
```

### 6. Common Mistakes & Pitfalls

- Trusting input straight from the LLM without sanitization.
- Forgetting to configure CORS properly for HTTP/SSE clients.

### 7. Best Practices

- Use strict CORS policies, restricting origins to known clients.
- Apply principle of least privilege to the MongoDB user role.
- Validate streamable HTTP headers (`Mcp-Method`, `Mcp-Name`) for early request routing and security.

### 8. Interactive Quiz

**Q:** Why use dual authentication (API Key + JWT)?
_Answer:_ It provides flexibility for both machine-to-machine integrations (API keys) and user-centric sessions (JWTs).

### 9. Practical Exercises

- Implement a basic CORS middleware that only allows `http://localhost:3000`.

### 10. Exercise Solutions

```typescript
import cors from "cors";
app.use(cors({ origin: "http://localhost:3000" }));
```

### 11. Chapter Summary

Robust security layers, spanning from network authentication to query sanitization, ensure the safety of your data when exposing MCP servers over HTTP/SSE.

## Part 18 -- Unit, Integration & End-to-End Testing

### 1. Concept Explanation

Using Vitest and `mongodb-memory-server` to run tests without a live MongoDB Atlas instance.

### 2. Why It Matters

Fast, reliable tests ensure business logic remains correct through refactors.

### 3. Step-by-Step Code

```typescript
import { MongoMemoryServer } from "mongodb-memory-server";
const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri();
```

### 4. Line-by-Line Breakdown

- Spins up a local, in-memory MongoDB instance for isolated testing.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  TestRunner --> StartMongoMemory;
  StartMongoMemory --> RunTests;
  RunTests --> StopMongoMemory;
```

### 6. Common Mistakes & Pitfalls

- Not cleaning up the database between tests.

### 7. Best Practices

- Drop collections in an `afterEach` hook.

### 8. Interactive Quiz

**Q:** Why use `mongodb-memory-server` instead of mocks?
_Answer:_ It tests actual database query execution and indexes.

### 9. Practical Exercises

- Write a Vitest configuration file.

### 10. Exercise Solutions

Create `vitest.config.ts` and set up test environments.

### 11. Chapter Summary

Comprehensive testing with in-memory databases guarantees reliability without flakiness.

## Part 19 -- Docker & Docker Compose Containerization

### 1. Concept Explanation

Packaging the MCP server into a Docker image for consistent deployment across environments.

### 2. Why It Matters

Docker eliminates environment discrepancies and simplifies dependency management.

### 3. Step-by-Step Code

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["node", "dist/index.js"]
```

### 4. Line-by-Line Breakdown

- Uses lightweight alpine node image.
- Installs dependencies and builds the TypeScript code.
- Runs the built file.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  Source --> DockerBuild;
  DockerBuild --> Image;
  Image --> Container;
```

### 6. Common Mistakes & Pitfalls

- Running the container as root.

### 7. Best Practices

- Use a non-root user in the Dockerfile.

### 8. Interactive Quiz

**Q:** Why use `node:alpine`?
_Answer:_ It drastically reduces the Docker image size.

### 9. Practical Exercises

- Write a `.dockerignore` file.

### 10. Exercise Solutions

Exclude `node_modules`, `dist`, and `.env`.

### 11. Chapter Summary

Containerization makes the MCP Server portable and deployment-ready.

## Part 20 -- Client Integration & Network Configuration

### 1. Concept Explanation

Configuring clients to connect to the MCP server. For local Stdio, clients spawn the process. For Network MCP via HTTP/SSE, clients connect to an endpoint (e.g., `http://localhost:3000/sse`) and pass Authorization headers.

### 2. Why It Matters

Proper integration is essential. Networked setups allow multiple clients to share the same knowledge graph securely over HTTP.

### 3. Step-by-Step Code

```json
{
  "mcpServers": {
    "mongo-memory-remote": {
      "url": "http://localhost:3000/messages",
      "type": "streamable-http",
      "headers": {
        "Authorization": "Bearer YOUR_JWT_TOKEN",
        "X-API-Key": "mcp-memory-api-key"
      },
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/logLevel": "info"
      }
    }
  }
}
```

### 4. Line-by-Line Breakdown

- We define a remote MCP server using a Streamable HTTP URL (`http://localhost:3000/messages`) instead of legacy SSE (`/sse`).
- We set `"type": "streamable-http"` so modern AI clients (Antigravity, Cursor, Gemini CLI) send direct POST RPCs statelessly over `/messages`.
- We supply the required dual authentication headers to pass security middleware.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  ClientApp -->|HTTP POST /messages + Headers| Messages_Endpoint;
  Messages_Endpoint -->|JSON-RPC 2026-07-28| MCP_Server;
```

### 6. Common Mistakes & Pitfalls

- Using legacy `"type": "sse"` with `/sse` in Antigravity or Gemini CLI loaders, which causes session ID mismatch (`session not found`). Use `"url": "http://localhost:3000/messages"` with `"type": "streamable-http"`.
- Forgetting to include authentication headers, leading to 401 Unauthorized errors.

### 7. Best Practices

- Store API keys securely in client environment variables rather than hardcoding them in configuration files.
- Ensure the server URL uses HTTPS in production environments.

### 8. Interactive Quiz

**Q:** How does a network client specify the server to connect to?
_Answer:_ By providing a URL to the SSE endpoint rather than a local command.

### 9. Practical Exercises

- Configure a generic HTTP MCP client to connect to your local server on port 3000.

### 10. Exercise Solutions

Set the connection string to `http://localhost:3000/sse` and attach an `Authorization` header.

### 11. Chapter Summary

Network MCP integration enables seamless and secure connections from diverse clients by leveraging HTTP/SSE, robust header-based authentication, and stateless `_meta` protocol metadata parsing.

## Part 21 -- Production Best Practices & SOLID Principles

### 1. Concept Explanation

Applying SOLID principles to refactor code, ensuring components are open for extension but closed for modification.

### 2. Why It Matters

Reduces technical debt and makes adding new tools or features trivial.

### 3. Step-by-Step Code

```typescript
interface ILogger {
  log(msg: string): void;
}
class ConsoleLogger implements ILogger {
  log(msg: string) {
    console.error(msg);
  }
}
```

### 4. Line-by-Line Breakdown

- Defines an interface (Dependency Inversion).
- Implements it concretely.

### 5. Mermaid Diagrams

```mermaid
classDiagram
  ILogger <|-- ConsoleLogger
  ILogger <|-- FileLogger
```

### 6. Common Mistakes & Pitfalls

- Creating God classes that handle transport, business logic, and DB calls.

### 7. Best Practices

- Use Dependency Injection containers if the project grows large enough.

### 8. Interactive Quiz

**Q:** What does the 'S' in SOLID stand for?
_Answer:_ Single Responsibility Principle.

### 9. Practical Exercises

- Refactor a massive `index.ts` into separated interfaces.

### 10. Exercise Solutions

Extract tool handlers into distinct class files that implement a `IToolHandler` interface.

### 11. Chapter Summary

Software design principles ensure long-term sustainability of the codebase.

## Part 22 -- Advanced Features (Pagination, Soft Delete, Multi-project, Versioning)

### 1. Concept Explanation

Implementing cursor-based pagination for large memory queries and soft deletes to preserve data history.

### 2. Why It Matters

Retrieving thousands of memories will crash the LLM context window; pagination is mandatory.

### 3. Step-by-Step Code

```typescript
async function fetchPage(cursorId: string, limit: number) {
  return db
    .collection("memories")
    .find({ _id: { $gt: new ObjectId(cursorId) }, deletedAt: null })
    .limit(limit);
}
```

### 4. Line-by-Line Breakdown

- Uses `_id` comparison for fast cursor-based pagination.
- Excludes soft-deleted records.

### 5. Mermaid Diagrams

```mermaid
graph LR;
  Request1 --> Page1;
  Page1 -->|Returns Cursor| Request2;
  Request2 --> Page2;
```

### 6. Common Mistakes & Pitfalls

- Using `skip()` for pagination on large datasets (it's O(N)).

### 7. Best Practices

- Always use cursor-based pagination.

### 8. Interactive Quiz

**Q:** Why is `skip()` bad for pagination?
_Answer:_ It scans and skips documents sequentially, slowing down on deeper pages.

### 9. Practical Exercises

- Add a `deletedAt` field to the Memory schema.

### 10. Exercise Solutions

Update the Zod schema and MongoDB indexes to support the `deletedAt` field.

### 11. Chapter Summary

Advanced features make the system robust enough for enterprise-scale workloads.

## Part 23 -- Final Capstone Project & Deployment Review

### 1. Concept Explanation

A complete review of the deployed architecture, verifying security, logs, performance, and correctness.

### 2. Why It Matters

A pre-flight checklist ensures no crucial steps (like indexing or environment variables) were missed.

### 3. Step-by-Step Code

```bash
npm run build
npm run test:e2e
docker-compose up -d
```

### 4. Line-by-Line Breakdown

- Build the final artifacts.
- Run end-to-end tests.
- Deploy via Docker.

### 5. Mermaid Diagrams

```mermaid
graph TD;
  Build --> Test;
  Test --> Deploy;
  Deploy --> Monitor;
```

### 6. Common Mistakes & Pitfalls

- Deploying with `NODE_ENV=development`.

### 7. Best Practices

- Use a CI/CD pipeline (like GitHub Actions) to automate this process.

### 8. Interactive Quiz

**Q:** What should `NODE_ENV` be set to in production?
_Answer:_ `production`.

### 9. Practical Exercises

- Write a GitHub Actions workflow to run the test suite.

### 10. Exercise Solutions

Create `.github/workflows/test.yml` using `actions/setup-node`.

### 11. Chapter Summary

Congratulations! You have built, tested, and deployed a production-ready MongoDB Memory MCP Server.
