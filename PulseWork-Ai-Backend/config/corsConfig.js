import cors from "cors";
import { getConfig } from "./envConfig.js";
import { securityLog } from "../services/securityLog.js";
import { sanitizeText } from "../services/logSanitizer.js";

export function createOriginValidator(origins = getConfig().corsOrigins, getLogger = null) {
  const allowedOrigins = new Set(origins);
  return (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    securityLog("cors.rejected", { origin: sanitizeText(origin, 200) }, getLogger?.());
    return callback(new Error("Origin is not allowed by CORS"));
  };
}

export function createCorsConfig(origins = getConfig().corsOrigins, getLogger = null) {
  return cors({
    origin: createOriginValidator(origins, getLogger),
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type", "x-csrf-token"],
    maxAge: 600,
  });
}
