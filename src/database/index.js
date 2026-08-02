import { MongoClient } from "mongodb";
import { logger } from "../utils/logger.js";
import { DatabaseError } from "../utils/errors.js";

let client = null;
let dbInstance = null;

export async function connectDatabase(uri, dbName = null) {
  if (client) return dbInstance;
  try {
    client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000
    });
    await client.connect();
    dbInstance = client.db(dbName || undefined);
    logger.info("Connected to MongoDB database successfully");
    return dbInstance;
  } catch (error) {
    logger.error("Failed to connect to MongoDB", { error: error.message });
    throw new DatabaseError(`MongoDB connection error: ${error.message}`);
  }
}

export function getDatabase() {
  if (!dbInstance) {
    throw new DatabaseError("Database connection has not been initialized");
  }
  return dbInstance;
}

export async function createIndexes() {
  const db = getDatabase();
  const collection = db.collection("memories");

  // Compound index for fast queries by project and type
  await collection.createIndex(
    { projectId: 1, type: 1, isDeleted: 1, createdAt: -1 },
    { name: "idx_project_type_recency" }
  );

  // Tag query index
  await collection.createIndex(
    { projectId: 1, tags: 1, isDeleted: 1 },
    { name: "idx_project_tags" }
  );

  // Full-text search index
  await collection.createIndex(
    { title: "text", content: "text", tags: "text" },
    {
      name: "idx_text_search",
      weights: { title: 10, tags: 5, content: 1 }
    }
  );

  logger.info("MongoDB indexes created successfully");
}

export async function closeDatabase() {
  if (client) {
    await client.close();
    client = null;
    dbInstance = null;
    logger.info("MongoDB database connection closed");
  }
}
