import cors from "cors";
import { getConfig } from "./envConfig.js";
import { securityLog } from "../services/securityLog.js";
import { sanitizeText } from "../services/logSanitizer.js";

function compileOriginMatcher(pattern) {
  const normalized = String(pattern || "").trim().replace(/\/+$/, "");
  if (!normalized) return null;
  if (!normalized.includes("*")) {
    return (origin) => origin === normalized;
  }
  const escaped = normalized
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, "[^./?#]+");
  const regex = new RegExp(`^${escaped}$`);
  return (origin) => regex.test(origin);
}

export function createOriginValidator(origins = getConfig().corsOrigins, getLogger = null) {
  const matchers = origins.map(compileOriginMatcher).filter(Boolean);
  return (origin, callback) => {
    const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : origin;
    if (!normalizedOrigin || matchers.some((matches) => matches(normalizedOrigin))) {
      return callback(null, true);
    }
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
