import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const configSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  TRANSPORT: z.enum(["stdio", "http"]).default("stdio"),
  PORT: z.coerce.number().default(3000),
  MONGODB_URI: z.string().default("mongodb://localhost:27017/agent_memory"),
  LOG_LEVEL: z
    .enum(["error", "warn", "info", "http", "verbose", "debug", "silly"])
    .default("info"),
  ENABLE_AUTH: z.preprocess(
    (val) => val === "true" || val === true,
    z.boolean().default(false)
  ),
  API_KEY: z.string().optional().default("mcp_secret_key_dev"),
  JWT_SECRET: z
    .string()
    .optional()
    .default("dev_secret_jwt_key_32_characters_min")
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
