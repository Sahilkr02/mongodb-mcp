import { connectDatabase, closeDatabase, getDatabase } from "../database/index.js";

async function dumpAllMemories() {
  console.log("\n=======================================================");
  console.log(" 📦 MongoDB Memory Database Content Inspector");
  console.log("=======================================================\n");

  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/agent_memory";

  try {
    await connectDatabase(mongoUri);
    const db = getDatabase();

    // Count all documents
    const totalCount = await db.collection("memories").countDocuments({});
    console.log(`Total Documents in 'memories' collection: ${totalCount}\n`);

    // List all distinct projectIds
    const projectIds = await db.collection("memories").distinct("projectId");
    console.log("Distinct Project IDs in database:", projectIds);

    // List documents for TodoNative
    const todoNativeDocs = await db.collection("memories").find({ projectId: "TodoNative" }).toArray();
    console.log(`\nDocuments with projectId = 'TodoNative': (${todoNativeDocs.length})`);
    todoNativeDocs.forEach((doc, idx) => {
      console.log(`\n--- Memory ${idx + 1} ---`);
      console.log("ID:", doc._id.toString());
      console.log("Project ID:", doc.projectId);
      console.log("Type:", doc.type);
      console.log("Title:", doc.title);
      console.log("Tags:", doc.tags);
      console.log("Content Snippet:", doc.content ? doc.content.slice(0, 100) + "..." : "");
    });

    // Also check lowercase 'todonative' or case variations
    const caseDocs = await db.collection("memories").find({ projectId: { $regex: /^todonative$/i } }).toArray();
    console.log(`\nTotal case-insensitive matches for 'todonative': ${caseDocs.length}`);

    console.log("\n=======================================================\n");
  } catch (err) {
    console.error("❌ Inspection Error:", err.message);
  } finally {
    await closeDatabase();
  }
}

dumpAllMemories();
