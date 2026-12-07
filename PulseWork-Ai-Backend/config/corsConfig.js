import cors from "cors";
import { getConfig } from "./envConfig.js";

export function createCorsConfig(origins = getConfig().corsOrigins) {
  const allowedOrigins = new Set(origins);
  return cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type", "x-csrf-token"],
    maxAge: 600,
  });
}
