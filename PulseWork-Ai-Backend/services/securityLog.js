import defaultLogger from "../config/logger.js";
import { redact, sanitizeText } from "./logSanitizer.js";

const INFO_EVENTS = new Set([
  "auth.register.success",
  "auth.login.success",
  "auth.logout",
  "upload.created",
  "upload.deleted",
  "upload.downloaded",
  "task.created",
  "task.updated",
  "task.deleted",
  "task.completed",
]);

const BRUTE_FORCE_WINDOW_MS = 15 * 60 * 1000;
const BRUTE_FORCE_THRESHOLD = 5;
const loginFailuresByIp = new Map();

export function resetSecurityLogState() {
  loginFailuresByIp.clear();
}

function trackLoginFailure(ip, requestId, targetLogger) {
  if (!ip) return;
  const now = Date.now();
  const cutoff = now - BRUTE_FORCE_WINDOW_MS;
  const entry = loginFailuresByIp.get(ip) || { timestamps: [], alertedAt: null };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);
  entry.timestamps.push(now);

  if (entry.timestamps.length >= BRUTE_FORCE_THRESHOLD && (!entry.alertedAt || entry.alertedAt <= cutoff)) {
    entry.alertedAt = now;
    const warnFn = typeof targetLogger?.warn === "function" ? targetLogger.warn.bind(targetLogger) : null;
    if (warnFn) {
      warnFn("auth.login.suspicious", redact({
        kind: "security",
        event: "auth.login.suspicious",
        ip: sanitizeText(ip, 100),
        requestId: requestId ? sanitizeText(requestId, 100) : undefined,
        failures: entry.timestamps.length,
        windowMinutes: 15,
        at: new Date(now).toISOString(),
      }));
    }
  }

  loginFailuresByIp.set(ip, entry);
}

export function securityLog(event, details = {}, targetLogger = defaultLogger) {
  const logger = targetLogger || defaultLogger;
  const level = INFO_EVENTS.has(event) ? "info" : "warn";
  const logFn = typeof logger?.[level] === "function"
    ? logger[level].bind(logger)
    : logger?.warn?.bind(logger) || logger?.info?.bind(logger);

  const payload = redact({
    ...details,
    kind: "security",
    event,
    userId: details.userId ? String(details.userId) : undefined,
    targetUserId: details.targetUserId ? String(details.targetUserId) : undefined,
    ip: details.ip ? sanitizeText(details.ip, 100) : undefined,
    requestId: details.requestId ? sanitizeText(details.requestId, 100) : undefined,
    at: new Date().toISOString(),
  });

  if (logFn) logFn(event, payload);

  if (event === "auth.login.failed") {
    trackLoginFailure(payload?.ip, payload?.requestId, logger);
  }
}
