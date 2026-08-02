import crypto from "crypto";
import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

/**
 * Generate a cryptographically secure 64-character API Key
 */
export function generateApiKey(prefix = "mcp_key") {
  const randomBytes = crypto.randomBytes(32).toString("hex");
  return `${prefix}_${randomBytes}`;
}

/**
 * Generate a signed JWT Token carrying developer/client tenant claims
 */
export function generateJwtToken(
  payload = {},
  secret = config.JWT_SECRET,
  options = { expiresIn: "30d" }
) {
  const defaultPayload = {
    userId: payload.userId || "usr_dev_101",
    tenantId: payload.tenantId || "acme-corp",
    projectId: payload.projectId || "crm-app",
    role: payload.role || "developer",
    iat: Math.floor(Date.now() / 1000)
  };

  const token = jwt.sign(defaultPayload, secret, options);
  return {
    token,
    payload: defaultPayload,
    expiresIn: options.expiresIn
  };
}

// CLI Execution Handler
if (process.argv[1] && process.argv[1].endsWith("generateAuth.js")) {
  const type = process.argv[2] || "--all";

  console.log("\n=======================================================");
  console.log("  MongoDB Memory MCP Server — Auth Credential Generator");
  console.log("=======================================================\n");

  if (type === "--key" || type === "--all") {
    const apiKey = generateApiKey();
    console.log("🔑 Generated API Key:");
    console.log(`   ${apiKey}\n`);
    console.log("   Add to your .env file:");
    console.log(`   API_KEY=${apiKey}\n`);
    console.log("   Client Header:");
    console.log(`   X-API-Key: ${apiKey}\n`);
  }

  if (type === "--jwt" || type === "--all") {
    const jwtResult = generateJwtToken(
      {
        userId: "usr_client_88",
        tenantId: "client-org",
        projectId: "crm-app",
        role: "admin"
      },
      config.JWT_SECRET
    );

    console.log("🔐 Generated JWT Token (Valid for 30 days):");
    console.log(`   ${jwtResult.token}\n`);
    console.log("   Decoded Payload:");
    console.log(JSON.stringify(jwtResult.payload, null, 2));
    console.log("\n   Client Header:");
    console.log(`   Authorization: Bearer ${jwtResult.token}\n`);
  }

  console.log("=======================================================\n");
}
