import express from "express";
import cors from "cors";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { createAuthMiddleware } from "../middleware/authMiddleware.js";
import { logger } from "../utils/logger.js";

export function createHttpServer({
  mcpServer,
  _service,
  apiKey,
  jwtSecret,
  enableAuth = true
}) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const authMiddleware = createAuthMiddleware({
    apiKey,
    jwtSecret,
    enabled: enableAuth
  });

  // Map of active SSE sessions
  const sseTransports = new Map();

  // Health check endpoint
  app.get("/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      service: "mongodb-memory-mcp"
    });
  });

  // GET /sse endpoint establishing Server-Sent Events stream
  app.get("/sse", authMiddleware, async (req, res) => {
    logger.info("New SSE client connection established", { auth: req.auth });
    const transport = new SSEServerTransport("/messages", res);
    sseTransports.set(transport.sessionId, transport);

    transport.onclose = () => {
      logger.info("SSE client disconnected", {
        sessionId: transport.sessionId
      });
      sseTransports.delete(transport.sessionId);
    };

    await mcpServer.connect(transport);
  });

  // POST /messages endpoint receiving client JSON-RPC messages
  app.post("/messages", authMiddleware, async (req, res) => {
    const sessionId = req.query.sessionId;
    const transport = sseTransports.get(sessionId);
    if (!transport) {
      return res.status(404).json({ error: "Session not found or closed" });
    }
    await transport.handlePostMessage(req, res);
  });

  return app;
}
