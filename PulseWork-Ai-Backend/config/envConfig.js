import "dotenv/config";
import { z } from "zod";

export const DEFAULT_MONGODB_URI = "mongodb://127.0.0.1:27017/pulsework_workforce";

export function getConfig() {
  const nodeEnv = process.env.NODE_ENV || "development";
  const cost = Number.parseInt(process.env.BCRYPT_COST || "12", 10);
  const uploadMaxBytes = Number.parseInt(process.env.UPLOAD_MAX_BYTES || "10485760", 10);
  return {
    nodeEnv,
    port: Number.parseInt(process.env.PORT || "5000", 10),
    mongodbUri: process.env.MONGODB_URI || DEFAULT_MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET || "",
    bcryptCost: cost,
    adminEmail: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
    adminPassword: process.env.ADMIN_PASSWORD || "",
    seedSampleEmployee: nodeEnv !== "production",
    corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
      .split(",").map((origin) => origin.trim().replace(/\/+$/, "")).filter(Boolean),
    uploadMaxBytes,
    geminiApiKey: process.env.GEMINI_API_KEY || "",
    geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    logLevel: process.env.LOG_LEVEL || (nodeEnv === "test" ? "silent" : "info"),
    logDir: process.env.LOG_DIR || "./logs",
  };
}

export function validateEnvironment() {
  const config = getConfig();
  if (config.jwtSecret.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");
  if (!Number.isInteger(config.bcryptCost) || config.bcryptCost < 10 || config.bcryptCost > 31) {
    throw new Error("BCRYPT_COST must be an integer from 10 to 31");
  }
  if (Boolean(config.adminEmail) !== Boolean(config.adminPassword)) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must both be configured to seed an administrator");
  }
  if (config.adminEmail && !z.email().safeParse(config.adminEmail).success) {
    throw new Error("ADMIN_EMAIL must be a valid email address");
  }
  if (config.adminPassword && (Buffer.byteLength(config.adminPassword, "utf8") < 10
    || Buffer.byteLength(config.adminPassword, "utf8") > 72)) {
    throw new Error("ADMIN_PASSWORD must be between 10 and 72 UTF-8 bytes");
  }
  if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
    throw new Error("PORT must be a valid TCP port");
  }
  if (!Number.isInteger(config.uploadMaxBytes) || config.uploadMaxBytes < 1) {
    throw new Error("UPLOAD_MAX_BYTES must be a positive integer");
  }
  return config;
}
