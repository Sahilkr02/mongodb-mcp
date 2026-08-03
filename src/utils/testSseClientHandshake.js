import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { connectDatabase, closeDatabase } from "../database/index.js";
import { MemoryService } from "../services/memoryService.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerTools } from "../tools/index.js";
import { registerResources } from "../resources/index.js";
import { registerPrompts } from "../prompts/index.js";
import { createHttpServer } from "../transports/httpServer.js";

async function testSseClientHandshake() {
  console.log("\n=======================================================");
  console.log(" 🧪 Testing Official MCP SDK SSEClientTransport Handshake");
  console.log("=======================================================\n");

  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/agent_memory";
  const apiKey = "mcp_key_proj_TodoNative_b16b3031cba990fb21b22479d36957ebd73585604e7a6d1c";

  await connectDatabase(mongoUri);
  const service = new MemoryService();
  const mcpServer = new McpServer({ name: "mongodb-memory-mcp", version: "1.0.0" });
  
  // Register all tools, resources, and prompts on server
  registerTools(mcpServer, service);
  registerResources(mcpServer, service);
  registerPrompts(mcpServer, service);

  const app = createHttpServer({ mcpServer, service, apiKey, jwtSecret: "test_secret_32_chars", enableAuth: true });
  const server = app.listen(0);
  const address = server.address();
  const sseUrl = new globalThis.URL(`http://localhost:${address.port}/sse`);

  console.log(`1. Connecting SSEClientTransport to ${sseUrl.href}...`);

  try {
    const transport = new SSEClientTransport(sseUrl, {
      requestInit: {
        headers: {
          "X-API-Key": apiKey
        }
      }
    });

    const client = new Client(
      { name: "test-client", version: "1.0.0" },
      { capabilities: {} }
    );

    console.log("2. Performing MCP Client connect() & initialize handshake...");
    await client.connect(transport);
    console.log("   ✅ SSE Connection & Initialize Handshake PASSED!");

    console.log("\n3. Testing tool execution via SSE stream...");
    const toolsResult = await client.listTools();
    console.log(`   ✅ Successfully retrieved ${toolsResult.tools.length} tools over SSE!`);

    console.log("\n4. Testing resources listing via SSE stream...");
    const resourcesResult = await client.listResourceTemplates();
    console.log(`   ✅ Successfully retrieved ${resourcesResult.resourceTemplates.length} resource templates over SSE!`);

    console.log("\n5. Testing prompts listing via SSE stream...");
    const promptsResult = await client.listPrompts();
    console.log(`   ✅ Successfully retrieved ${promptsResult.prompts.length} prompts over SSE!`);

    console.log("\n=======================================================");
    console.log(" 🎉 OFFICIAL MCP SDK SSE CLIENT HANDSHAKE PASSED 100%!");
    console.log("=======================================================\n");

    await transport.close();
  } catch (err) {
    console.error("❌ SSE Client Handshake Failed:", err);
  } finally {
    server.close();
    await closeDatabase();
  }
}

testSseClientHandshake();
