import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../app.js";
import { connectDB } from "../config/dbConfig.js";
import { createLogger } from "../config/logger.js";
import User from "../model/User.js";
import RevokedToken from "../model/RevokedToken.js";
import { maskEmail, redact, sanitizeText, stripQuery } from "../services/logSanitizer.js";
import { resetSecurityLogState, securityLog } from "../services/securityLog.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-only-logger-secret-that-is-long-enough-1234";
process.env.BCRYPT_COST = "10";

function createSpyLogger() {
  const entries = [];
  const push = (level) => (message, meta = {}) => {
    entries.push({ level, message, meta });
  };
  return {
    entries,
    error: push("error"),
    warn: push("warn"),
    info: push("info"),
    http: push("http"),
    debug: push("debug"),
    clear() {
      entries.length = 0;
    },
  };
}

let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { dbName: "pulsework_workforce_logger_test" } });
  await connectDB(mongo.getUri("pulsework_workforce_logger_test"));
  await RevokedToken.init();
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await mongo.stop();
});

test("redact removes password, token, authorization, cookie, and key fields at any depth", () => {
  const input = {
    userId: "u1",
    password: "SuperSecretPassword123",
    token: "jwt-token-value",
    authorization: "Bearer secret-jwt",
    cookie: "session=abc",
    key: "raw-key-value",
    nested: {
      apiKey: "gemini-or-cloudinary-key",
      deep: {
        passwordHash: "hash-val",
        xCsrfToken: "csrf-val",
        safeField: "keep-me",
      },
    },
    items: [{ secret: "hidden", ok: true }],
  };

  const cleaned = redact(input);
  const serialized = JSON.stringify(cleaned);
  assert.equal(cleaned.userId, "u1");
  assert.equal(cleaned.nested.deep.safeField, "keep-me");
  assert.equal(cleaned.items[0].ok, true);
  for (const forbidden of ["SuperSecretPassword123", "jwt-token-value", "Bearer secret-jwt", "session=abc", "raw-key-value", "gemini-or-cloudinary-key", "hash-val", "csrf-val", "hidden"]) {
    assert.equal(serialized.includes(forbidden), false);
  }
  assert.equal(Object.hasOwn(cleaned, "password"), false);
  assert.equal(Object.hasOwn(cleaned, "token"), false);
  assert.equal(Object.hasOwn(cleaned, "authorization"), false);
  assert.equal(Object.hasOwn(cleaned, "cookie"), false);
  assert.equal(Object.hasOwn(cleaned, "key"), false);
  assert.equal(Object.hasOwn(cleaned.nested, "apiKey"), false);
  assert.equal(Object.hasOwn(cleaned.nested.deep, "passwordHash"), false);
  assert.equal(Object.hasOwn(cleaned.items[0], "secret"), false);
});

test("maskEmail, stripQuery, and sanitizeText protect log integrity", () => {
  assert.equal(maskEmail("john.doe@example.com"), "j***@example.com");
  assert.equal(maskEmail("a@example.com"), "*@example.com");
  assert.equal(maskEmail("not-an-email"), undefined);
  assert.equal(stripQuery("/api/tasks?status=Pending&token=secret#frag"), "/api/tasks");
  assert.equal(sanitizeText("line1\r\nFAKE LOG LINE\x00", 200), "line1 FAKE LOG LINE");
  assert.equal(sanitizeText("x".repeat(300), 200).length, 200);
});

test("responses carry X-Request-Id matching the request log and never log query strings", async () => {
  const spy = createSpyLogger();
  const app = createApp({ services: { logger: spy } });

  const response = await request(app)
    .get("/api/tasks?secretQuery=doNotLogMe&token=abc")
    .expect(401);
  assert.equal(response.body.message, "Authentication required");

  const requestId = response.headers["x-request-id"];
  assert.ok(requestId);

  const httpEntry = spy.entries.find((entry) => entry.message === "http");
  assert.ok(httpEntry);
  assert.equal(httpEntry.level, "warn");
  assert.equal(httpEntry.meta.requestId, requestId);
  assert.equal(httpEntry.meta.path, "/api/tasks");
  assert.equal(JSON.stringify(spy.entries).includes("doNotLogMe"), false);
  assert.equal(JSON.stringify(spy.entries).includes("secretQuery"), false);

  const tokenRejected = spy.entries.find((entry) => entry.meta?.event === "auth.token.rejected");
  assert.ok(tokenRejected);
  assert.equal(tokenRejected.meta.reason, "missing");
  assert.equal(tokenRejected.meta.requestId, requestId);
});

test("failed login logs auth.login.failed without password or full email, and success logs without token", async () => {
  resetSecurityLogState();
  const spy = createSpyLogger();
  const app = createApp({ services: { logger: spy } });
  const email = "jennifer.smith@example.test";
  const password = "A-very-secret-password-99";
  const passwordHash = await bcrypt.hash(password, 10);
  const createdUser = await User.create({
    name: "Jennifer Smith",
    email,
    passwordHash,
    role: "user",
    status: "active",
  });

  await request(app)
    .post("/api/auth/login")
    .send({ email, password: "Wrong-Password-123" })
    .expect(401);

  const failed = spy.entries.find((entry) => entry.meta?.event === "auth.login.failed");
  assert.ok(failed);
  assert.equal(failed.level, "warn");
  assert.equal(failed.meta.email, "j***@example.test");
  const failedJson = JSON.stringify(spy.entries);
  assert.equal(failedJson.includes("Wrong-Password-123"), false);
  assert.equal(failedJson.includes(email), false);

  spy.clear();
  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email, password })
    .expect(200);
  assert.ok(loginRes.body.token);

  const success = spy.entries.find((entry) => entry.meta?.event === "auth.login.success");
  assert.ok(success);
  assert.equal(success.level, "info");
  assert.equal(success.meta.userId, String(createdUser._id));
  const successJson = JSON.stringify(spy.entries);
  assert.equal(successJson.includes(loginRes.body.token), false);
  assert.equal(successJson.includes(password), false);
  assert.equal(successJson.includes(email), false);
});

test("5 failed logins from one IP emit one auth.login.suspicious warning", () => {
  resetSecurityLogState();
  const spy = createSpyLogger();
  const ip = "203.0.113.42";

  for (let attempt = 1; attempt <= 6; attempt += 1) {
    securityLog("auth.login.failed", { email: "target@example.test", ip, requestId: `req-${attempt}` }, spy);
  }

  const suspicious = spy.entries.filter((entry) => entry.meta?.event === "auth.login.suspicious");
  assert.equal(suspicious.length, 1);
  assert.equal(suspicious[0].level, "warn");
  assert.equal(suspicious[0].meta.ip, ip);
  assert.equal(suspicious[0].meta.failures, 5);
});

test("unhandled errors log stack trace while HTTP response omits stack", async () => {
  const spy = createSpyLogger();
  const failingApp = createApp({
    models: {
      ...createApp().locals.models,
      RevokedToken: {
        exists: async () => {
          throw new Error("Simulated revocation store crash");
        },
      },
    },
    services: { logger: spy },
  });

  const user = await User.create({
    name: "Crash Test",
    email: `crash-${Date.now()}@example.test`,
    passwordHash: await bcrypt.hash("A-safe-password-42", 10),
    role: "user",
    status: "active",
  });
  const loginRes = await request(createApp())
    .post("/api/auth/login")
    .send({ email: user.email, password: "A-safe-password-42" })
    .expect(200);

  const errRes = await request(failingApp)
    .get("/api/auth/me?secret=123")
    .set("Authorization", `Bearer ${loginRes.body.token}`)
    .expect(500);

  assert.deepEqual(errRes.body, { message: "Internal server error" });
  assert.equal(Object.hasOwn(errRes.body, "stack"), false);
  assert.ok(errRes.headers["x-request-id"]);

  const errLog = spy.entries.find((entry) => entry.level === "error" && entry.message === "Unhandled API error");
  assert.ok(errLog);
  assert.equal(errLog.meta.requestId, errRes.headers["x-request-id"]);
  assert.equal(errLog.meta.path, "/api/auth/me");
  assert.match(errLog.meta.stack, /Simulated revocation store crash/);
});

test("Winston logger writes app.log, error.log (with stack), and security.log in LOG_DIR", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pulsework-logs-"));
  const fileLogger = createLogger({ nodeEnv: "production", level: "info", logDir: tmpDir });
  try {
    fileLogger.info("Normal operational log", { password: "should-not-write" });
    fileLogger.warn("auth.login.failed", { kind: "security", event: "auth.login.failed", email: "alex@example.test", ip: "127.0.0.1" });
    fileLogger.error("Boom", { stack: "Error: Boom\n    at test", requestId: "r-1" });

    await new Promise((resolve) => setTimeout(resolve, 250));

    const appLog = fs.readFileSync(path.join(tmpDir, "app.log"), "utf8");
    const errorLog = fs.readFileSync(path.join(tmpDir, "error.log"), "utf8");
    const securityLogContent = fs.readFileSync(path.join(tmpDir, "security.log"), "utf8");

    assert.match(appLog, /Normal operational log/);
    assert.equal(appLog.includes("should-not-write"), false);
    assert.equal(appLog.includes("Error: Boom"), false);
    assert.match(errorLog, /Error: Boom/);
    assert.match(securityLogContent, /auth\.login\.failed/);
    assert.match(securityLogContent, /a\*\*\*@example\.test/);
    assert.equal(securityLogContent.includes("Normal operational log"), false);
  } finally {
    fileLogger.close();
    await new Promise((resolve) => setTimeout(resolve, 100));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
