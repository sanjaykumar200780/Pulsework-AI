import test from "node:test";
import assert from "node:assert/strict";
import { databaseNameFromUri } from "../config/dbConfig.js";
import { validateEnvironment } from "../config/envConfig.js";

test("databaseNameFromUri extracts a database name without exposing credentials", () => {
  assert.equal(databaseNameFromUri("mongodb://user:password@127.0.0.1:27017/workforce_test?authSource=admin"), "workforce_test");
  assert.throws(() => databaseNameFromUri("mongodb://127.0.0.1:27017"), /include a database name/);
});

test("startup rejects weak JWT secrets and bcrypt costs below ten", () => {
  const originalSecret = process.env.JWT_SECRET;
  const originalCost = process.env.BCRYPT_COST;
  process.env.JWT_SECRET = "too-short";
  process.env.BCRYPT_COST = "9";
  assert.throws(() => validateEnvironment(), /JWT_SECRET/);
  process.env.JWT_SECRET = "01234567890123456789012345678901";
  assert.throws(() => validateEnvironment(), /BCRYPT_COST/);
  if (originalSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalSecret;
  if (originalCost === undefined) delete process.env.BCRYPT_COST;
  else process.env.BCRYPT_COST = originalCost;
});

test("admin bootstrap requires a valid email and strong password together", () => {
  const originalSecret = process.env.JWT_SECRET;
  const originalCost = process.env.BCRYPT_COST;
  const originalEmail = process.env.ADMIN_EMAIL;
  const originalPassword = process.env.ADMIN_PASSWORD;
  try {
    process.env.JWT_SECRET = "01234567890123456789012345678901";
    process.env.BCRYPT_COST = "10";
    process.env.ADMIN_EMAIL = "admin@example.test";
    delete process.env.ADMIN_PASSWORD;
    assert.throws(() => validateEnvironment(), /must both be configured/);
    process.env.ADMIN_PASSWORD = "short";
    assert.throws(() => validateEnvironment(), /10 and 72 UTF-8 bytes/);
    process.env.ADMIN_PASSWORD = "a-strong-admin-password";
    assert.equal(validateEnvironment().adminEmail, "admin@example.test");
  } finally {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
    if (originalCost === undefined) delete process.env.BCRYPT_COST;
    else process.env.BCRYPT_COST = originalCost;
    if (originalEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = originalEmail;
    if (originalPassword === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = originalPassword;
  }
});
