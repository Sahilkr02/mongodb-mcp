import winston from "winston";
import { config } from "../config/index.js";

export const logger = winston.createLogger({
  level: config.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: "mongodb-memory-mcp" },
  transports: [
    new winston.transports.Console({
      stderrLevels: [
        "error",
        "warn",
        "info",
        "debug",
        "http",
        "verbose",
        "silly"
      ]
    })
  ]
});
