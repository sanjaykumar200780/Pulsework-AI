import { randomUUID } from "node:crypto";
import defaultLogger from "../config/logger.js";
import { sanitizeText, stripQuery } from "../services/logSanitizer.js";

function chunkByteLength(chunk, encoding) {
  if (!chunk || typeof chunk === "function") return 0;
  if (Buffer.isBuffer(chunk)) return chunk.length;
  return Buffer.byteLength(String(chunk), typeof encoding === "string" ? encoding : undefined);
}

export default function requestLogger(req, res, next) {
  const requestId = randomUUID();
  req.id = requestId;
  res.setHeader("X-Request-Id", requestId);

  const startedAt = process.hrtime.bigint();
  let bytesWritten = 0;

  const originalWrite = res.write.bind(res);
  const originalEnd = res.end.bind(res);
  res.write = (...args) => {
    bytesWritten += chunkByteLength(args[0], args[1]);
    return originalWrite(...args);
  };
  res.end = (...args) => {
    bytesWritten += chunkByteLength(args[0], args[1]);
    return originalEnd(...args);
  };

  res.on("finish", () => {
    const pathOnly = stripQuery(req.originalUrl || req.url);
    if (req.method === "GET" && pathOnly === "/api/health") return;

    const logger = req.app?.locals?.services?.logger || defaultLogger;
    const durationMs = Math.round((Number(process.hrtime.bigint() - startedAt) / 1e6) * 100) / 100;
    const contentLength = Number.parseInt(String(res.getHeader("content-length") || ""), 10);
    const responseSize = Number.isFinite(contentLength) ? contentLength : bytesWritten;
    const status = res.statusCode;
    const level = status >= 500 ? "error" : status >= 400 ? "warn" : "info";
    const logFn = typeof logger?.[level] === "function"
      ? logger[level].bind(logger)
      : logger?.info?.bind(logger);
    if (!logFn) return;

    logFn("http", {
      type: "http",
      requestId,
      method: req.method,
      path: pathOnly,
      status,
      durationMs,
      ip: sanitizeText(req.ip, 100),
      userId: req.user?._id ? String(req.user._id) : undefined,
      responseSize,
    });
  });

  next();
}
