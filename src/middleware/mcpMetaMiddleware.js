import { logger } from "../utils/logger.js";

export function parseMcpMeta(req, res, next) {
  const body = req.body || {};
  const meta = body.params?._meta || {};

  req.mcpMeta = {
    protocolVersion:
      meta["io.modelcontextprotocol/protocolVersion"] || "2026-07-28",
    clientCapabilities:
      meta["io.modelcontextprotocol/clientCapabilities"] || {},
    logLevel: meta["io.modelcontextprotocol/logLevel"] || "info"
  };

  if (meta["io.modelcontextprotocol/logLevel"]) {
    logger.level = req.mcpMeta.logLevel;
  }

  next();
}
