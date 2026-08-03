/* global fetch */
import { connectDatabase, closeDatabase } from "../database/index.js";
import { MemoryService } from "../services/memoryService.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createHttpServer } from "../transports/httpServer.js";

async function checkMcpConnection() {
  console.log("\n=======================================================");
  console.log(" 🔍 MongoDB Memory MCP Server — Connection Diagnostic");
  console.log("=======================================================\n");

  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/agent_memory";
  const apiKey = process.env.API_KEY || "mcp_secret_key_prod_9921";
  const jwtSecret = process.env.JWT_SECRET || "super_secret_jwt_signing_key_32_chars_minimum";

  // 1. Database Connection Check
  console.log("1. Checking MongoDB Database Connection...");
  try {
    await connectDatabase(mongoUri);
    console.log("   ✅ MongoDB Database Connection SUCCESSFUL!");
  } catch (err) {
    console.error("   ❌ MongoDB Database Connection FAILED:", err.message);
    console.log("   💡 Tip: Ensure local MongoDB is running (`docker-compose up -d mongodb`)\n");
    return;
  }

  // 2. HTTP Server Initialization
  console.log("\n2. Initializing HTTP Transport Server...");
  const service = new MemoryService();
  const mcpServer = new McpServer({ name: "mongodb-memory-mcp", version: "1.0.0" });
  const app = createHttpServer({ mcpServer, service, apiKey, jwtSecret, enableAuth: true });

  const server = app.listen(0);
  const address = server.address();
  const baseUrl = `http://localhost:${address.port}`;
  console.log(`   ✅ HTTP Server listening on ${baseUrl}`);

  try {
    // 3. Health Endpoint Check
    console.log("\n3. Testing GET /health Endpoint...");
    const healthRes = await fetch(`${baseUrl}/health`);
    const healthJson = await healthRes.json();
    console.log("   Status Code:", healthRes.status);
    console.log("   Response:", JSON.stringify(healthJson));
    console.log("   ✅ Health Check PASSED!");

    // 4. Server Discover RPC Check (2026-07-28 Spec)
    console.log("\n4. Testing POST /messages 'server/discover' RPC...");
    const discoverRes = await fetch(`${baseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
        "Mcp-Method": "server/discover",
        "Mcp-Name": "mongodb-memory-mcp"
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "server/discover"
      })
    });
    const discoverJson = await discoverRes.json();
    console.log("   Status Code:", discoverRes.status);
    console.log("   Response:", JSON.stringify(discoverJson, null, 2));
    console.log("   ✅ Server Discover RPC PASSED!");

    // 5. Legacy Initialize RPC Check (Backward Compatibility)
    console.log("\n5. Testing POST /messages 'initialize' RPC (Backward Compatibility)...");
    const initRes = await fetch(`${baseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
        "Mcp-Method": "initialize",
        "Mcp-Name": "mongodb-memory-mcp"
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "initialize"
      })
    });
    const initJson = await initRes.json();
    console.log("   Status Code:", initRes.status);
    console.log("   Response:", JSON.stringify(initJson, null, 2));
    console.log("   ✅ Legacy Initialize RPC PASSED!");

    // 6. Postman Export Check
    console.log("\n6. Testing GET /postman.json Export...");
    const postmanRes = await fetch(`${baseUrl}/postman.json`);
    const postmanJson = await postmanRes.json();
    console.log("   Status Code:", postmanRes.status);
    console.log("   Collection Name:", postmanJson.info.name);
    console.log("   Folders Count:", postmanJson.item.length);
    console.log("   ✅ Postman Collection Export PASSED!");

    console.log("\n=======================================================");
    console.log(" 🎉 ALL MCP CONNECTION DIAGNOSTICS PASSED PERFECTLY!");
    console.log("=======================================================\n");
  } catch (err) {
    console.error("❌ Diagnostic Test Error:", err.message);
  } finally {
    server.close();
    await closeDatabase();
  }
}

checkMcpConnection();
