import { connectDatabase, closeDatabase, getDatabase } from "../database/index.js";

async function insertUserApiKey() {
  console.log("\n=======================================================");
  console.log(" 🔑 Registering User Project API Key in MongoDB");
  console.log("=======================================================\n");

  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/agent_memory";
  const userApiKey = "mcp_key_proj_TodoNative_b16b3031cba990fb21b22479d36957ebd73585604e7a6d1c";

  try {
    await connectDatabase(mongoUri);
    const db = getDatabase();

    // 1. Ensure Developer Exists
    const devDoc = {
      developerId: "dev_todonative_owner",
      name: "TodoNative Owner",
      email: "owner@todonative.app",
      company: "TodoNative Corp",
      projects: ["TodoNative"],
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await db.collection("developers").updateOne(
      { developerId: "dev_todonative_owner" },
      { $setOnInsert: devDoc },
      { upsert: true }
    );
    console.log("   ✅ Developer 'dev_todonative_owner' ensured!");

    // 2. Ensure API Key Document Exists in api_keys collection
    const keyDoc = {
      keyId: "key_todonative_active_01",
      key: userApiKey,
      name: "TodoNative Production Key",
      developerId: "dev_todonative_owner",
      projectId: "TodoNative",
      permissions: ["read", "write", "delete"],
      isRevoked: false,
      lastUsedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await db.collection("api_keys").updateOne(
      { key: userApiKey },
      { $set: keyDoc },
      { upsert: true }
    );

    console.log(`   ✅ API Key '${userApiKey}' successfully stored and activated in MongoDB!`);

    // 3. Verify lookup
    const foundKey = await db.collection("api_keys").findOne({ key: userApiKey, isRevoked: false });
    console.log("   ✅ Verification Lookup Result:");
    console.log("      keyId:", foundKey.keyId);
    console.log("      projectId:", foundKey.projectId);
    console.log("      developerId:", foundKey.developerId);
    console.log("      isRevoked:", foundKey.isRevoked);

    console.log("\n=======================================================");
    console.log(" 🎉 API KEY REGISTRATION COMPLETED SUCCESSFULLY!");
    console.log("=======================================================\n");
  } catch (err) {
    console.error("❌ Key Registration Error:", err.message);
  } finally {
    await closeDatabase();
  }
}

insertUserApiKey();
