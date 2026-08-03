import { MCP_ERROR_CODES } from "../models/mcpSpecConstants.js";

export class AppError extends Error {
  constructor(
    message,
    statusCode = 500,
    code = MCP_ERROR_CODES.INTERNAL_ERROR
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message) {
    super(message, 400, MCP_ERROR_CODES.INVALID_PARAMS);
  }
}

export class NotFoundError extends AppError {
  constructor(message) {
    super(message, 404, MCP_ERROR_CODES.INVALID_PARAMS);
  }
}

export class DatabaseError extends AppError {
  constructor(message) {
    super(message, 500, MCP_ERROR_CODES.INTERNAL_ERROR);
  }
}
