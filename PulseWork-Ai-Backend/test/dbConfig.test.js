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
