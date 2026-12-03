import "dotenv/config";

export const DEFAULT_MONGODB_URI = "mongodb://127.0.0.1:27017/pulsework_workforce";

export function getConfig() {
  const cost = Number.parseInt(process.env.BCRYPT_COST || "12", 10);
  const uploadMaxBytes = Number.parseInt(process.env.UPLOAD_MAX_BYTES || "10485760", 10);
  return {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number.parseInt(process.env.PORT || "5000", 10),
    mongodbUri: process.env.MONGODB_URI || DEFAULT_MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET || "",
    bcryptCost: cost,
    corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
      .split(",").map((origin) => origin.trim()).filter(Boolean),
    uploadMaxBytes,
    geminiApiKey: process.env.GEMINI_API_KEY || "",
    geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  };
}

export function validateEnvironment() {
  const config = getConfig();
  if (config.jwtSecret.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");
  if (!Number.isInteger(config.bcryptCost) || config.bcryptCost < 10 || config.bcryptCost > 31) {
    throw new Error("BCRYPT_COST must be an integer from 10 to 31");
  }
  if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
    throw new Error("PORT must be a valid TCP port");
  }
  if (!Number.isInteger(config.uploadMaxBytes) || config.uploadMaxBytes < 1) {
    throw new Error("UPLOAD_MAX_BYTES must be a positive integer");
  }
  return config;
}
