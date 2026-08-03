import { ObjectId } from "mongodb";
import { getDatabase } from "../database/index.js";

function buildProjectIdFilter(projectId) {
  if (!projectId) return null;
  const escaped = String(projectId).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return { $regex: new RegExp(`^${escaped}$`, "i") };
}

export class MemoryRepository {
  get collection() {
    return getDatabase().collection("memories");
  }

  async create(data) {
    const doc = {
      ...data,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const result = await this.collection.insertOne(doc);
    return { _id: result.insertedId, ...doc };
  }

  async findById(id) {
    if (!ObjectId.isValid(id)) return null;
    return await this.collection.findOne({
      _id: new ObjectId(id),
      isDeleted: false
    });
  }

  async update(id, updateData) {
    if (!ObjectId.isValid(id)) return null;
    const filter = { _id: new ObjectId(id), isDeleted: false };
    const updateDoc = {
      $set: {
        ...updateData,
        updatedAt: new Date().toISOString()
      },
      $inc: { version: 1 }
    };
    const result = await this.collection.findOneAndUpdate(filter, updateDoc, {
      returnDocument: "after"
    });
    return result;
  }

  async delete(id, permanent = false) {
    if (!ObjectId.isValid(id)) return false;
    const filter = { _id: new ObjectId(id) };
    if (permanent) {
      const res = await this.collection.deleteOne(filter);
      return res.deletedCount > 0;
    } else {
      const res = await this.collection.updateOne(filter, {
        $set: { isDeleted: true, updatedAt: new Date().toISOString() }
      });
      return res.modifiedCount > 0;
    }
  }

  async list({ projectId, type, limit = 20, skip = 0 }) {
    const filter = { isDeleted: false };
    if (projectId) filter.projectId = buildProjectIdFilter(projectId);
    if (type) filter.type = type;

    const items = await this.collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await this.collection.countDocuments(filter);
    return { items, total, limit, skip };
  }

  async searchFullText(query, { projectId, type, limit = 20 }) {
    const filter = {
      $text: { $search: query },
      isDeleted: false
    };
    if (projectId) filter.projectId = buildProjectIdFilter(projectId);
    if (type) filter.type = type;

    return await this.collection
      .find(filter, { projection: { score: { $meta: "textScore" } } })
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .toArray();
  }

  async findByTags(tags, { projectId, limit = 20 }) {
    const filter = {
      tags: { $in: tags },
      isDeleted: false
    };
    if (projectId) filter.projectId = buildProjectIdFilter(projectId);

    return await this.collection
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  }

  async findRecent(projectId, limit = 10) {
    const filter = { isDeleted: false };
    if (projectId) filter.projectId = buildProjectIdFilter(projectId);

    return await this.collection
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  }
}
