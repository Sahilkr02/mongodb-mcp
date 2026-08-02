import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { fileURLToPath } from "url";
import path from "path";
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

export async function createServer(customConfig = config) {
  logger.info("Initializing MongoDB Memory MCP Server...");

  // 1. Connect Database
  await connectDatabase(customConfig.MONGODB_URI);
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

  return { server, memoryService };
}

export async function startServer(customConfig = config) {
  const { server, memoryService } = await createServer(customConfig);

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

  return { server, transport, memoryService };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  startServer().catch((err) => {
    logger.error("Fatal error starting server", {
      error: err.message,
      stack: err.stack
    });
    process.exit(1);
  });
}
