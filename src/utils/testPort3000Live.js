/* global fetch */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

async function testPort3000Live() {
  console.log("\n=======================================================");
  console.log(" 🌐 Testing Live Port 3000 SSE Connection");
  console.log("=======================================================\n");

  const apiKey = "mcp_key_proj_TodoNative_b16b3031cba990fb21b22479d36957ebd73585604e7a6d1c";
  const sseUrl = new URL("http://localhost:3000/sse");

  try {
    const transport = new SSEClientTransport(sseUrl, {
      requestInit: {
        headers: {
          "X-API-Key": apiKey
        }
      }
    });

    const client = new Client(
      { name: "live-test-client", version: "1.0.0" },
      { capabilities: {} }
    );

    console.log("1. Connecting live client to http://localhost:3000/sse...");
    await client.connect(transport);
    console.log("   ✅ Connection & Initialize Handshake SUCCESSFUL!");

    console.log("\n2. Listing available tools over live SSE connection...");
    const toolsResult = await client.listTools();
    console.log(`   ✅ Successfully retrieved ${toolsResult.tools.length} tools over live HTTP SSE!`);
    toolsResult.tools.slice(0, 5).forEach((tool, idx) => {
      console.log(`      ${idx + 1}. ${tool.name} — ${tool.description.slice(0, 60)}...`);
    });

    console.log("\n=======================================================");
    console.log(" 🎉 LIVE PORT 3000 SSE TEST PASSED 100%!");
    console.log("=======================================================\n");

    await transport.close();
  } catch (err) {
    console.error("❌ Live Port 3000 Test Error:", err);
  }
}

testPort3000Live();
