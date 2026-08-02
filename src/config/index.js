import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const configSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  MONGODB_URI: z.string().default("mongodb://localhost:27017/agent_memory"),
  LOG_LEVEL: z
    .enum(["error", "warn", "info", "http", "verbose", "debug", "silly"])
    .default("info")
});

export function loadConfig(envOverride = null) {
  const env = envOverride || process.env;
  const parsed = configSchema.safeParse(env);
  if (!parsed.success) {
    console.error("Invalid environment configuration:", parsed.error.format());
    throw new Error("Invalid environment configuration");
  }
  return parsed.data;
}

export const config = loadConfig();
