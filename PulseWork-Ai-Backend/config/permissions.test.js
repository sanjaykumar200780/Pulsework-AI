import test from "node:test";
import assert from "node:assert/strict";
import { hasPermission } from "./permissions.js";

test("permission matrix denies unknown roles and permissions", () => {
  assert.equal(hasPermission("user", "tasks:create"), true);
  assert.equal(hasPermission("user", "users:manage"), false);
  assert.equal(hasPermission("admin", "users:manage"), true);
  assert.equal(hasPermission("superuser", "users:manage"), false);
});
