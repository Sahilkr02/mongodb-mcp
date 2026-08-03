import { connectDatabase, closeDatabase } from "../database/index.js";
import { MemoryService } from "../services/memoryService.js";
import { DeveloperService } from "../services/developerService.js";

async function activateTodoNativeProject() {
  console.log("\n=======================================================");
  console.log(" 🚀 Activating & Testing MCP Memory for TodoNative");
  console.log("=======================================================\n");

  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/agent_memory";

  try {
    // 1. Connect DB
    await connectDatabase(mongoUri);
    const devService = new DeveloperService();
    const memoryService = new MemoryService();

    const projectId = "TodoNative";

    // 2. Register/Ensure Project Exists
    console.log("1. Ensuring 'TodoNative' project exists in database...");
    try {
      await devService.createProject({
        projectId,
        name: "TodoNative Mobile App",
        description: "React Native Todo application with persistent AI memory context.",
        tags: ["react-native", "mobile", "todonative"]
      });
      console.log("   ✅ Project 'TodoNative' registered successfully!");
    } catch (err) {
      if (err.message.includes("already exists")) {
        console.log("   ✅ Project 'TodoNative' already exists.");
      } else {
        throw err;
      }
    }

    // 3. Create Initial Architectural Decision Memory
    console.log("\n2. Writing Initial Architectural Decision Memory for TodoNative...");
    const decision = await memoryService.createMemory({
      projectId,
      type: "decision",
      title: "TodoNative MCP Memory Integration",
      content: "Integrated MongoDB Memory MCP Server into TodoNative workspace. All AI Agents will load context from memory://project/TodoNative and record architectural choices.",
      tags: ["setup", "architecture", "todonative", "mcp"]
    });
    console.log("   ✅ Decision Memory Created! ID:", decision._id || decision.id);

    // 4. Create Initial Note
    console.log("\n3. Writing Developer Setup Note for TodoNative...");
    const note = await memoryService.createMemory({
      projectId,
      type: "note",
      title: "TodoNative Workspace Rules Active",
      content: "Workspace rules configured in .agents/rules/mcp-memory.md and CLAUDE.md for automatic pre-flight decision searches.",
      tags: ["rules", "context", "todonative"]
    });
    console.log("   ✅ Note Memory Created! ID:", note._id || note.id);

    // 5. Search Memories for TodoNative
    console.log("\n4. Searching Memories for 'TodoNative'...");
    const searchResults = await memoryService.searchMemories("TodoNative", { projectId, limit: 10 });
    const items = Array.isArray(searchResults) ? searchResults : searchResults.items || [];
    console.log(`   ✅ Found ${items.length} memories for TodoNative:`);
    items.forEach((item, idx) => {
      console.log(`      ${idx + 1}. [${item.type.toUpperCase()}] ${item.title}`);
    });

    // 6. Fetch Project Context Breakdown
    console.log("\n5. Fetching Project Context Analytics for 'TodoNative'...");
    const context = await memoryService.getProjectContext(projectId);
    console.log("   ✅ Context Summary:", JSON.stringify(context.summary, null, 2));

    console.log("\n=======================================================");
    console.log(" 🎉 TodoNative MCP MEMORY ACTIVATION PASSED 100%!");
    console.log("=======================================================\n");
  } catch (err) {
    console.error("❌ TodoNative MCP Activation Error:", err.message);
  } finally {
    await closeDatabase();
  }
}

activateTodoNativeProject();
