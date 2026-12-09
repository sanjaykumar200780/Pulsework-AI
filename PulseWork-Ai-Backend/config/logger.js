import fs from "node:fs";
import path from "node:path";
import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import { redact } from "../services/logSanitizer.js";

const LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const LEVEL_COLORS = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "cyan",
  debug: "gray",
};

winston.addColors(LEVEL_COLORS);

function copySymbols(source, target) {
  for (const sym of Object.getOwnPropertySymbols(source)) {
    target[sym] = source[sym];
  }
  return target;
}

const redactFormat = winston.format((info) => {
  const { level, message, timestamp, ...meta } = info;
  const cleanMeta = redact(meta);
  const result = {
    ...(timestamp ? { timestamp } : {}),
    level,
    message: typeof message === "string" ? redact(message) : message,
    ...(cleanMeta && typeof cleanMeta === "object" ? cleanMeta : {}),
  };
  return copySymbols(info, result);
});

const stripStackFormat = winston.format((info) => {
  if (!Object.hasOwn(info, "stack")) return info;
  const copy = { ...info };
  delete copy.stack;
  return copySymbols(info, copy);
});

const securityOnlyFormat = winston.format((info) => (info.kind === "security" ? info : false));

function devConsoleFormat() {
  return winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    redactFormat(),
    stripStackFormat(),
    winston.format.colorize({ level: true }),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
      return `${timestamp} ${level}: ${message}${extra}`;
    }),
  );
}

function jsonFormat({ includeStack = false } = {}) {
  const steps = [
    winston.format.timestamp(),
    redactFormat(),
  ];
  if (!includeStack) steps.push(stripStackFormat());
  steps.push(winston.format.json());
  return winston.format.combine(...steps);
}

export function createLogger(options = {}) {
  const nodeEnv = options.nodeEnv ?? process.env.NODE_ENV ?? "development";
  const isTest = nodeEnv === "test";
  const level = options.level ?? process.env.LOG_LEVEL ?? (isTest ? "silent" : "info");
  const silent = level === "silent" || Boolean(options.silent);
  const logDir = path.resolve(options.logDir ?? process.env.LOG_DIR ?? "./logs");

  const transports = [
    new winston.transports.Console({
      silent,
      level: silent ? "error" : level,
      format: nodeEnv === "production" ? jsonFormat() : devConsoleFormat(),
    }),
  ];

  if (!silent) {
    fs.mkdirSync(logDir, { recursive: true });

    const sharedRotate = {
      dirname: logDir,
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "14d",
    };

    transports.push(
      new winston.transports.File({
        filename: path.join(logDir, "app.log"),
        maxsize: 20 * 1024 * 1024,
        maxFiles: 14,
        format: jsonFormat(),
      }),
      new DailyRotateFile({
        ...sharedRotate,
        filename: "app-%DATE%.log",
        format: jsonFormat(),
      }),
      new winston.transports.File({
        filename: path.join(logDir, "error.log"),
        level: "error",
        maxsize: 20 * 1024 * 1024,
        maxFiles: 14,
        format: jsonFormat({ includeStack: true }),
      }),
      new DailyRotateFile({
        ...sharedRotate,
        filename: "error-%DATE%.log",
        level: "error",
        format: jsonFormat({ includeStack: true }),
      }),
      new winston.transports.File({
        filename: path.join(logDir, "security.log"),
        maxsize: 20 * 1024 * 1024,
        maxFiles: 14,
        format: winston.format.combine(securityOnlyFormat(), jsonFormat()),
      }),
      new DailyRotateFile({
        ...sharedRotate,
        filename: "security-%DATE%.log",
        format: winston.format.combine(securityOnlyFormat(), jsonFormat()),
      }),
    );
  }

  return winston.createLogger({
    levels: LEVELS,
    level: silent ? "error" : level,
    silent,
    transports,
  });
}

let defaultInstance = null;

function getDefaultLogger() {
  if (!defaultInstance) {
    defaultInstance = createLogger();
  }
  return defaultInstance;
}

function forward(level) {
  return (...args) => {
    const instance = getDefaultLogger();
    return instance[level](...args);
  };
}

const logger = {
  error: forward("error"),
  warn: forward("warn"),
  info: forward("info"),
  http: forward("http"),
  debug: forward("debug"),
  close: () => (defaultInstance ? defaultInstance.close() : undefined),
};

export default logger;
