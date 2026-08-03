import express from "express";
import cors from "cors";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { createAuthMiddleware } from "../middleware/authMiddleware.js";
import { parseMcpMeta } from "../middleware/mcpMetaMiddleware.js";
import { handleServerDiscover } from "../mcp/discoverHandler.js";
import { HeaderMismatchError } from "../models/mcpSpecConstants.js";
import { generatePostmanCollection } from "../utils/postmanGenerator.js";
import { DeveloperService } from "../services/developerService.js";
import { logger } from "../utils/logger.js";

export function createHttpServer({
  mcpServer,
  service,
  apiKey,
  jwtSecret,
  enableAuth = true,
  devService = new DeveloperService()
}) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const authMiddleware = createAuthMiddleware({
    apiKey,
    jwtSecret,
    enabled: enableAuth
  });

  // Master Admin Auth Middleware for Management REST APIs
  const adminAuthMiddleware = (req, res, next) => {
    if (!enableAuth) return next();
    const adminKey =
      req.headers["x-admin-api-key"] || req.headers["x-api-key"] || "";
    const authHeader = req.headers["authorization"] || "";
    const extracted =
      adminKey || (authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "");

    if (extracted !== apiKey) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Invalid or missing Master Admin API Key"
      });
    }
    next();
  };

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

  // ----------------------------------------------------
  // Project & Developer Management REST APIs
  // ----------------------------------------------------
  app.post("/api/projects/create", adminAuthMiddleware, async (req, res) => {
    try {
      const proj = await devService.createProject(req.body);
      res.status(201).json(proj);
    } catch (err) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  });

  app.get("/api/projects", adminAuthMiddleware, async (req, res) => {
    const list = await devService.listProjects(req.query);
    res.json(list);
  });

  app.get("/api/projects/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const proj = await devService.getProject(req.params.id);
      res.json(proj);
    } catch (err) {
      res.status(err.statusCode || 404).json({ error: err.message });
    }
  });

  app.post(
    "/api/developers/register",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const dev = await devService.registerDeveloper(req.body);
        res.status(201).json(dev);
      } catch (err) {
        res.status(err.statusCode || 400).json({ error: err.message });
      }
    }
  );

  app.post("/api/keys/generate", adminAuthMiddleware, async (req, res) => {
    try {
      const key = await devService.generateProjectApiKey(req.body);
      res.status(201).json(key);
    } catch (err) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  });

  app.post("/api/tokens/generate", adminAuthMiddleware, async (req, res) => {
    try {
      const token = await devService.generateProjectJwtToken(req.body);
      res.status(201).json(token);
    } catch (err) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  });

  app.post("/api/keys/revoke", adminAuthMiddleware, async (req, res) => {
    try {
      const result = await devService.revokeApiKey(req.body.keyId);
      res.json(result);
    } catch (err) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  });

  app.get("/api/developers/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const profile = await devService.getDeveloperProfile(req.params.id);
      res.json(profile);
    } catch (err) {
      res.status(err.statusCode || 404).json({ error: err.message });
    }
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

    const sessionId = req.query.sessionId;
    const transport = sseTransports.get(sessionId);

    // If an active SSE session transport exists, delegate to SDK transport handler
    if (transport) {
      await transport.handlePostMessage(req, res, req.body);
      return;
    }

    // ----------------------------------------------------
    // Stateless RPC Fallbacks (No active SSE session)
    // ----------------------------------------------------

    // Handle mandatory server/discover RPC statelessly
    if (bodyMethod === "server/discover") {
      const discoveryResult = handleServerDiscover();
      return res.json({
        jsonrpc: "2.0",
        id: req.body?.id || 1,
        result: discoveryResult
      });
    }

    // Handle subscriptions/listen stream statelessly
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

    // Handle initialize method statelessly for backward compatibility
    if (bodyMethod === "initialize") {
      return res.json({
        jsonrpc: "2.0",
        id: req.body?.id || 1,
        result: {
          protocolVersion: "2026-07-28",
          capabilities: {
            tools: {},
            resources: {},
            prompts: {}
          },
          serverInfo: {
            name: "mongodb-memory-mcp",
            version: "1.0.0"
          },
          resultType: "complete"
        }
      });
    }

    if (bodyMethod === "notifications/initialized") {
      return res.status(200).end();
    }

    // Fallback for direct stateless RPCs
    return res.status(200).json({
      jsonrpc: "2.0",
      id: req.body?.id || 1,
      result: { resultType: "complete", message: "RPC processed statelessly" }
    });
  });

  return app;
}
