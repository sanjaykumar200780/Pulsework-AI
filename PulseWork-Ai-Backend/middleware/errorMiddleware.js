import { ZodError } from "zod";
import multer from "multer";
import mongoose from "mongoose";
import defaultLogger from "../config/logger.js";
import { stripQuery } from "../services/logSanitizer.js";

export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: "Validation failed",
      errors: error.issues.map(({ path, message }) => ({ path: path.join("."), message })),
    });
  }
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({ message: error.code === "LIMIT_FILE_SIZE" ? "File exceeds the upload limit" : "Invalid file upload" });
  }
  if (error?.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON request body" });
  if (error?.type === "entity.too.large") return res.status(413).json({ message: "Request body is too large" });
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: "Invalid request data" });
  }
  if (error?.code === 11000) return res.status(409).json({ message: "A record with those details already exists" });
  if (error?.statusCode && error.statusCode >= 400 && error.statusCode < 600) {
    return res.status(error.statusCode).json({ message: error.publicMessage || "Request could not be completed" });
  }
  if (error.message === "Origin is not allowed by CORS") {
    return res.status(403).json({ message: "Origin is not allowed" });
  }
  const logger = req.app?.locals?.services?.logger || defaultLogger;
  logger.error("Unhandled API error", {
    name: error.name,
    message: error.message,
    stack: error.stack,
    requestId: req.id,
    method: req.method,
    path: stripQuery(req.originalUrl || req.url),
    userId: req.user?._id ? String(req.user._id) : undefined,
  });
  return res.status(500).json({ message: "Internal server error" });
}
