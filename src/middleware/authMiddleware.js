import jwt from "jsonwebtoken";
import { ApiKeyRepository } from "../repositories/apiKeyRepository.js";

export function createAuthMiddleware({
  apiKey,
  jwtSecret,
  enabled = true,
  apiKeyRepo = new ApiKeyRepository()
}) {
  return async (req, res, next) => {
    if (!enabled) {
      req.auth = { type: "anonymous" };
      return next();
    }

    const authHeader = req.headers["authorization"] || "";
    const customApiKey = req.headers["x-api-key"] || "";
    const extractedKey =
      customApiKey || (authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "");

    // 1. Check Master Admin API Key
    if (extractedKey && extractedKey === apiKey) {
      req.auth = { type: "api_key", role: "admin" };
      return next();
    }

    // 2. Dynamic Lookup in MongoDB api_keys Collection
    if (extractedKey && apiKeyRepo) {
      try {
        const dbKeyDoc = await apiKeyRepo.findByKey(extractedKey);
        if (dbKeyDoc) {
          await apiKeyRepo.updateLastUsed(dbKeyDoc.keyId);
          req.auth = {
            type: "project_api_key",
            developerId: dbKeyDoc.developerId,
            projectId: dbKeyDoc.projectId,
            permissions: dbKeyDoc.permissions
          };
          return next();
        }
      } catch (_err) {
        // Fallthrough to JWT check if DB lookup fails or uninitialized
      }
    }

    // 3. Validate Bearer JWT Token
    if (authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      try {
        const decoded = jwt.verify(token, jwtSecret);
        req.auth = decoded;
        return next();
      } catch (err) {
        return res.status(403).json({
          error: "Forbidden: Invalid or expired token",
          message: err.message
        });
      }
    }

    // 4. No valid credentials provided
    return res.status(401).json({
      error: "Unauthorized",
      message:
        "Missing authentication credentials. Provide valid project API key or JWT token."
    });
  };
}
