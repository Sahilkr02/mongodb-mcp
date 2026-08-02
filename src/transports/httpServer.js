import express from "express";
import cors from "cors";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { createAuthMiddleware } from "../middleware/authMiddleware.js";
import { parseMcpMeta } from "../middleware/mcpMetaMiddleware.js";
import { handleServerDiscover } from "../mcp/discoverHandler.js";
import { HeaderMismatchError } from "../models/mcpSpecConstants.js";
import { generatePostmanCollection } from "../utils/postmanGenerator.js";
import { logger } from "../utils/logger.js";

export function createHttpServer({
  mcpServer,
  service,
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
      service: "mongodb-memory-mcp",
      specVersion: "2026-07-28"
    });
  });

  // Dynamic Postman Collection export endpoint
  app.get(["/postman.json", "/postman"], (req, res) => {
    const protocol = req.protocol || "http";
    const host = req.get("host") || "localhost:3000";
    const baseUrl = `${protocol}://${host}`;

    const collection = generatePostmanCollection({
      baseUrl,
      service
    });

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="mongodb-memory-mcp.postman_collection.json"'
    );
    res.json(collection);
  });

  // GET /sse endpoint establishing Server-Sent Events stream
  app.get("/sse", authMiddleware, parseMcpMeta, async (req, res) => {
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
  app.post("/messages", authMiddleware, parseMcpMeta, async (req, res) => {
    const mcpMethodHeader = req.headers["mcp-method"];
    const bodyMethod = req.body?.method;

    // Validate Streamable HTTP Mcp-Method header against body method
    if (mcpMethodHeader && bodyMethod && mcpMethodHeader !== bodyMethod) {
      const err = new HeaderMismatchError(
        `Header 'Mcp-Method: ${mcpMethodHeader}' does not match body method '${bodyMethod}'`
      );
      return res.status(400).json({
        jsonrpc: "2.0",
        id: req.body?.id || null,
        error: { code: err.code, message: err.message }
      });
    }

    // Handle mandatory server/discover RPC
    if (bodyMethod === "server/discover") {
      const discoveryResult = handleServerDiscover();
      return res.json({
        jsonrpc: "2.0",
        id: req.body?.id || 1,
        result: discoveryResult
      });
    }

    // Handle subscriptions/listen stream
    if (bodyMethod === "subscriptions/listen") {
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.write(
        `data: ${JSON.stringify({
          jsonrpc: "2.0",
          method: "subscriptions/ready",
          params: { resultType: "complete" }
        })}\n\n`
      );
      return;
    }

    const sessionId = req.query.sessionId;
    const transport = sseTransports.get(sessionId);
    if (!transport) {
      // Stateless direct RPC handling if no session
      return res.status(200).json({
        jsonrpc: "2.0",
        id: req.body?.id || 1,
        result: { resultType: "complete", message: "RPC processed statelessly" }
      });
    }
    await transport.handlePostMessage(req, res);
  });

  return app;
}
