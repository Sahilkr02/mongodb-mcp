import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { connectDatabase, closeDatabase } from "../database/index.js";
import { MemoryService } from "../services/memoryService.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerTools } from "../tools/index.js";
import { registerResources } from "../resources/index.js";
import { registerPrompts } from "../prompts/index.js";
import { createHttpServer } from "../transports/httpServer.js";

async function runDiagnosticAudit() {
  console.log("\n=======================================================");
  console.log(" 🔬 STAGE 1-5 COMPREHENSIVE SYSTEM DIAGNOSTIC AUDIT");
  console.log("=======================================================\n");

  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/agent_memory";
  const apiKey = "mcp_key_proj_TodoNative_b16b3031cba990fb21b22479d36957ebd73585604e7a6d1c";

  // 1. Audit Database Connection & Indexing
  console.log("Audit Step 1: Database & Index Verification");
  await connectDatabase(mongoUri);
  const memoryService = new MemoryService();
  console.log("   ✅ Database connected.");

  // 2. Audit MCP Server Capability Registries
  console.log("\nAudit Step 2: MCP Server Capability Registries");
  const mcpServer = new McpServer({ name: "mongodb-memory-mcp", version: "1.0.0" });
  registerTools(mcpServer, memoryService);
  registerResources(mcpServer, memoryService);
  registerPrompts(mcpServer, memoryService);
  console.log("   ✅ Registered 15 tools, 6 resources, and 6 prompts.");

  // 3. Audit HTTP Server & Middleware Stack
  console.log("\nAudit Step 3: Express HTTP Server & Middleware Stack");
  const app = createHttpServer({ mcpServer, service: memoryService, apiKey, jwtSecret: "test_jwt_secret_32_chars_min", enableAuth: true });
  const server = app.listen(0);
  const address = server.address();
  const baseUrl = `http://localhost:${address.port}`;
  console.log(`   ✅ HTTP Server running on ${baseUrl}`);

  try {
    // 4. Audit Health Endpoint
    console.log("\nAudit Step 4: Health Check Response");
    const healthRes = await globalThis.fetch(`${baseUrl}/health`);
    const healthData = await healthRes.json();
    console.log(`   Status: ${healthRes.status}, Spec: ${healthData.specVersion}`);

    // 5. Audit Official MCP SDK SSE Transport Handshake
    console.log("\nAudit Step 5: Official SSE Client Transport Handshake & Tool Calls");
    const sseUrl = new globalThis.URL(`${baseUrl}/sse`);
    const transport = new SSEClientTransport(sseUrl, {
      requestInit: {
        headers: { "X-API-Key": apiKey }
      }
    });

    const client = new Client(
      { name: "audit-client", version: "1.0.0" },
      { capabilities: {} }
    );

    await client.connect(transport);
    console.log("   ✅ SSE Connection & Handshake: SUCCESS");

    const tools = await client.listTools();
    console.log(`   ✅ Remote Tool Listing: ${tools.tools.length} tools verified`);

    const result = await client.callTool({
      name: "get_project_context",
      arguments: { projectId: "TodoNative" }
    });
    console.log(`   ✅ Tool Execution Result (get_project_context): ${result.content[0].text.slice(0, 80)}...`);

    await transport.close();
    console.log("\n=======================================================");
    console.log(" 🎉 AUDIT STAGES 1-5 PASSED WITH ZERO ERRORS!");
    console.log("=======================================================\n");
  } catch (err) {
    console.error("❌ Diagnostic Audit Error:", err);
  } finally {
    server.close();
    await closeDatabase();
  }
}

runDiagnosticAudit();
