export const permissions = Object.freeze({
  user: Object.freeze([
    "tasks:read",
    "tasks:create",
    "tasks:update_own",
    "tasks:delete_own",
    "employees:read",
    "teams:read",
    "files:own",
    "ai:use",
    "notifications:own",
  ]),
  admin: Object.freeze([
    "tasks:read",
    "tasks:create",
    "tasks:manage_all",
    "employees:read",
    "employees:manage",
    "teams:read",
    "teams:manage",
    "files:own",
    "ai:use",
    "notifications:own",
    "users:manage",
  ]),
});

export function hasPermission(role, permission) {
  return Object.hasOwn(permissions, role) && permissions[role].includes(permission);
}
