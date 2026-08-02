import { getDatabase } from "../database/index.js";

export class DeveloperRepository {
  get collection() {
    return getDatabase().collection("developers");
  }

  async create(data) {
    const doc = {
      ...data,
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await this.collection.insertOne(doc);
    return doc;
  }

  async findByDeveloperId(developerId) {
    return await this.collection.findOne({ developerId, status: "active" });
  }

  async findByEmail(email) {
    return await this.collection.findOne({ email, status: "active" });
  }
}
