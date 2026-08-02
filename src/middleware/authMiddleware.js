import jwt from "jsonwebtoken";

export function createAuthMiddleware({ apiKey, jwtSecret, enabled = true }) {
  return (req, res, next) => {
    if (!enabled) {
      req.auth = { type: "anonymous" };
      return next();
    }

    const authHeader = req.headers["authorization"] || "";
    const customApiKey = req.headers["x-api-key"] || "";

    // 1. Validate API Key
    if (
      (customApiKey && customApiKey === apiKey) ||
      (authHeader.startsWith("Bearer ") && authHeader.slice(7) === apiKey)
    ) {
      req.auth = { type: "api_key", role: "admin" };
      return next();
    }

    // 2. Validate Bearer JWT Token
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

    // 3. No valid credentials provided
    return res.status(401).json({
      error: "Unauthorized",
      message:
        "Missing authentication credentials. Provide 'Authorization: Bearer <token>' or 'X-API-Key' header."
    });
  };
}
