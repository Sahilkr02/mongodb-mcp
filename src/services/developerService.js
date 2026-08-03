import crypto from "crypto";
import jwt from "jsonwebtoken";
import { ProjectRepository } from "../repositories/projectRepository.js";
import { DeveloperRepository } from "../repositories/developerRepository.js";
import { ApiKeyRepository } from "../repositories/apiKeyRepository.js";
import { createProjectSchema } from "../schemas/projectSchema.js";
import { createDeveloperSchema } from "../schemas/developerSchema.js";
import { generateApiKeySchema } from "../schemas/apiKeySchema.js";
import { config } from "../config/index.js";
import { ValidationError, NotFoundError } from "../utils/errors.js";

export class DeveloperService {
  constructor(
    projectRepo = new ProjectRepository(),
    developerRepo = new DeveloperRepository(),
    apiKeyRepo = new ApiKeyRepository()
  ) {
    this.projectRepo = projectRepo;
    this.developerRepo = developerRepo;
    this.apiKeyRepo = apiKeyRepo;
  }

  async createProject(input) {
    const validated = createProjectSchema.parse(input);
    const existing = await this.projectRepo.findByProjectId(
      validated.projectId
    );
    if (existing) {
      throw new ValidationError(
        `Project with ID '${validated.projectId}' already exists`
      );
    }
    return await this.projectRepo.create(validated);
  }

  async listProjects(params) {
    return await this.projectRepo.listProjects(params);
  }

  async getProject(projectId) {
    const proj = await this.projectRepo.findByProjectId(projectId);
    if (!proj) throw new NotFoundError(`Project '${projectId}' not found`);
    return proj;
  }

  async registerDeveloper(input) {
    const validated = createDeveloperSchema.parse(input);
    const existing = await this.developerRepo.findByEmail(validated.email);
    if (existing) {
      throw new ValidationError(
        `Developer with email '${validated.email}' already exists`
      );
    }
    const developerId = `dev_${crypto.randomBytes(8).toString("hex")}`;
    return await this.developerRepo.create({ developerId, ...validated });
  }

  async generateProjectApiKey(input) {
    const validated = generateApiKeySchema.parse(input);
    const developer = await this.developerRepo.findByDeveloperId(
      validated.developerId
    );
    if (!developer)
      throw new NotFoundError(`Developer '${validated.developerId}' not found`);

    const keyId = `key_${crypto.randomBytes(8).toString("hex")}`;
    const rawKey = `mcp_key_proj_${validated.projectId}_${crypto.randomBytes(24).toString("hex")}`;

    const keyDoc = await this.apiKeyRepo.createKey({
      keyId,
      key: rawKey,
      developerId: validated.developerId,
      projectId: validated.projectId,
      name: validated.name,
      permissions: validated.permissions
    });

    return {
      keyId: keyDoc.keyId,
      apiKey: keyDoc.key,
      projectId: keyDoc.projectId,
      developerId: keyDoc.developerId,
      name: keyDoc.name,
      createdAt: keyDoc.createdAt
    };
  }

  async generateProjectJwtToken({
    developerId,
    projectId,
    role = "developer",
    expiresIn = "30d"
  }) {
    const developer = await this.developerRepo.findByDeveloperId(developerId);
    if (!developer)
      throw new NotFoundError(`Developer '${developerId}' not found`);

    const payload = {
      developerId,
      projectId,
      role,
      company: developer.company
    };

    const token = jwt.sign(payload, config.JWT_SECRET, { expiresIn });
    return { token, payload, expiresIn };
  }

  async revokeApiKey(keyId) {
    const success = await this.apiKeyRepo.revokeKey(keyId);
    if (!success)
      throw new NotFoundError(
        `API key '${keyId}' not found or already revoked`
      );
    return { success: true, message: "API key revoked successfully", keyId };
  }

  async getDeveloperProfile(developerId) {
    const developer = await this.developerRepo.findByDeveloperId(developerId);
    if (!developer)
      throw new NotFoundError(`Developer '${developerId}' not found`);
    const activeKeys = await this.apiKeyRepo.listByDeveloperId(developerId);
    return { developer, activeKeys };
  }
}
