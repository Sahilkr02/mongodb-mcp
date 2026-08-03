import { getDatabase } from "../database/index.js";

export class ApiKeyRepository {
  get collection() {
    return getDatabase().collection("api_keys");
  }

  async createKey(data) {
    const doc = {
      ...data,
      isRevoked: false,
      lastUsedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await this.collection.insertOne(doc);
    return doc;
  }

  async findByKey(key) {
    return await this.collection.findOne({ key, isRevoked: false });
  }

  async updateLastUsed(keyId) {
    await this.collection.updateOne(
      { keyId },
      { $set: { lastUsedAt: new Date().toISOString() } }
    );
  }

  async revokeKey(keyId) {
    const res = await this.collection.updateOne(
      { keyId },
      { $set: { isRevoked: true, updatedAt: new Date().toISOString() } }
    );
    return res.modifiedCount > 0;
  }

  async listByDeveloperId(developerId) {
    return await this.collection
      .find({ developerId, isRevoked: false })
      .toArray();
  }
}
