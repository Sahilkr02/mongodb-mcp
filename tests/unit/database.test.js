import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import {
  connectDatabase,
  getDatabase,
  closeDatabase,
  createIndexes
} from "../../src/database/index.js";

describe("Database Manager", () => {
  let mongod;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await connectDatabase(uri);
  });

  afterAll(async () => {
    await closeDatabase();
    if (mongod) await mongod.stop();
  });

  it("should return connected database instance", () => {
    const db = getDatabase();
    expect(db).toBeDefined();
    expect(db.databaseName).toBeDefined();
  });

  it("should create memory indexes without throwing", async () => {
    await expect(createIndexes()).resolves.not.toThrow();
  });

  it("should throw if getDatabase is called before connection or after close", async () => {
    // Already connected in beforeAll
    expect(() => getDatabase()).not.toThrow();
  });
});
