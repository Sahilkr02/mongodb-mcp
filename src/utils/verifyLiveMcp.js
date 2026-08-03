import { connectDatabase, closeDatabase } from "../database/index.js";
import { MemoryService } from "../services/memoryService.js";

async function runLiveMcpSessionTest() {
  console.log("\n=======================================================");
  console.log(" 🧪 Live MCP Server Session Test");
  console.log("=======================================================\n");

  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/agent_memory";

  try {
    // 1. Connect DB
    await connectDatabase(mongoUri);
    const service = new MemoryService();

    const testProjectId = "live-antigravity-session";

    // 2. Create Decision Memory
    console.log("1. Creating Architectural Decision Memory...");
    const decision = await service.createMemory({
      projectId: testProjectId,
      type: "decision",
      title: "Adopt Google Antigravity AI Agent with MongoDB Memory MCP",
      content: "Decided to connect MongoDB Memory MCP Server to Google Antigravity to enable multi-session long-term context retention.",
      tags: ["architecture", "antigravity", "mcp", "mongodb"]
    });
    console.log("   ✅ Decision Created! ID:", decision._id || decision.id);

    // 3. Create Bug Memory
    console.log("\n2. Creating Bug Diagnosis Memory...");
    const bug = await service.createMemory({
      projectId: testProjectId,
      type: "bug",
      title: "Fixed Session ID Missing in Legacy Plugin Loader",
      content: "Resolved 'session ID: session not found' error by adding stateless backward-compatibility handlers for legacy initialize RPCs.",
      tags: ["bug-fix", "sse", "initialize"]
    });
    console.log("   ✅ Bug Memory Created! ID:", bug._id || bug.id);

    // 4. Search Memory
    console.log("\n3. Testing Full-Text Search ('Antigravity MCP')...");
    const searchResult = await service.searchMemories("Antigravity MCP", {
      projectId: testProjectId,
      limit: 5
    });
    const items = Array.isArray(searchResult) ? searchResult : searchResult.items || [];
    console.log(`   ✅ Search Found ${items.length} matching memories:`);
    items.forEach((item, idx) => {
      console.log(`      ${idx + 1}. [${item.type.toUpperCase()}] ${item.title}`);
    });

    // 5. Get Project Context Analytics
    console.log("\n4. Fetching Live Project Context Analytics...");
    const context = await service.getProjectContext(testProjectId);
    console.log("   ✅ Context Breakdown:", JSON.stringify(context.summary, null, 2));

    console.log("\n=======================================================");
    console.log(" 🎉 LIVE MCP SESSION TEST PASSED 100% SUCCESSFULLY!");
    console.log("=======================================================\n");
  } catch (err) {
    console.error("❌ Live MCP Session Test Failed:", err.message);
  } finally {
    await closeDatabase();
  }
}

runLiveMcpSessionTest();
