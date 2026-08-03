import { MemoryRepository } from "../repositories/memoryRepository.js";
import {
  createMemorySchema,
  updateMemorySchema
} from "../schemas/memorySchema.js";
import { NotFoundError } from "../utils/errors.js";

export class MemoryService {
  constructor(repository = new MemoryRepository()) {
    this.repo = repository;
  }

  async createMemory(input) {
    const validated = createMemorySchema.parse(input);
    return await this.repo.create(validated);
  }

  async getMemory(id) {
    const memory = await this.repo.findById(id);
    if (!memory) {
      throw new NotFoundError(`Memory item with ID '${id}' not found`);
    }
    return memory;
  }

  async updateMemory(input) {
    const validated = updateMemorySchema.parse(input);
    const updated = await this.repo.update(validated.id, validated);
    if (!updated) {
      throw new NotFoundError(
        `Memory item with ID '${validated.id}' not found`
      );
    }
    return updated;
  }

  async deleteMemory(id, permanent = false) {
    const success = await this.repo.delete(id, permanent);
    if (!success) {
      throw new NotFoundError(`Memory item with ID '${id}' not found`);
    }
    return { success: true, id };
  }

  async listMemories(params) {
    return await this.repo.list(params);
  }

  async searchMemories(query, options = {}) {
    let searchStr = query;
    let opts = options;

    if (typeof query === "object" && query !== null) {
      searchStr = query.query || "";
      opts = query;
    }

    if (!searchStr || typeof searchStr !== "string" || searchStr.trim() === "") {
      return await this.repo.findRecent(opts.projectId, opts.limit);
    }
    return await this.repo.searchFullText(searchStr, opts);
  }

  async getProjectContext(projectId) {
    const recent = await this.repo.findRecent(projectId, 50);
    const byType = {};
    for (const item of recent) {
      byType[item.type] = (byType[item.type] || 0) + 1;
    }
    return {
      projectId,
      summary: {
        totalMemories: recent.length,
        typeBreakdown: byType
      },
      recentMemories: recent
    };
  }

  async summarizeProject(projectId, types = []) {
    const context = await this.getProjectContext(projectId);
    let items = context.recentMemories;
    if (types.length > 0) {
      items = items.filter((item) => types.includes(item.type));
    }

    const markdown = items
      .map(
        (item) =>
          `### [${item.type.toUpperCase()}] ${item.title}\n*Tags:* ${item.tags ? item.tags.join(", ") : ""}\n\n${item.content}\n`
      )
      .join("\n---\n");

    return {
      projectId,
      summaryText: `# Project Knowledge Summary: ${projectId}\n\n${markdown}`
    };
  }

  async searchByTag(tags, options = {}) {
    const tagArray = Array.isArray(tags) ? tags : [tags];
    return await this.repo.findByTags(tagArray, options);
  }

  async searchByType(type, options = {}) {
    const { items } = await this.repo.list({ type, ...options });
    return items;
  }

  async recentMemories(projectId, limit = 10) {
    return await this.repo.findRecent(projectId, limit);
  }

  async vectorSearchMemory(vector, options = {}) {
    if (Array.isArray(vector)) {
      return await this.repo.findRecent(options.projectId, options.limit || 10);
    }
    return await this.searchMemories(String(vector), options);
  }
}
