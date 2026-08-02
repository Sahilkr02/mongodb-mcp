import { getDatabase } from "../database/index.js";

export class ProjectRepository {
  get collection() {
    return getDatabase().collection("projects");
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

  async findByProjectId(projectId) {
    return await this.collection.findOne({ projectId, status: "active" });
  }

  async listProjects({ limit = 50, skip = 0 } = {}) {
    const limitNum = Number(limit) || 50;
    const skipNum = Number(skip) || 0;
    const items = await this.collection
      .find({ status: "active" })
      .skip(skipNum)
      .limit(limitNum)
      .toArray();
    const total = await this.collection.countDocuments({ status: "active" });
    return { items, total, limit: limitNum, skip: skipNum };
  }
}
