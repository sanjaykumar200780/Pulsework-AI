import { securityLog } from "../services/securityLog.js";

export async function listUsers(req, res) {
  const { User } = req.app.locals.models;
  const users = await User.find().select("name email role status createdAt").sort({ createdAt: -1 }).lean();
  return res.json({ users });
}

export async function updateUser(req, res) {
  const { User } = req.app.locals.models;
  const { id } = req.validated.params;
  const changes = req.validated.body;
  const target = await User.findById(id);
  if (!target) return res.status(404).json({ message: "User not found" });
  if (String(target._id) === String(req.user._id) && (changes.role === "user" || changes.status === "disabled")) {
    return res.status(400).json({ message: "You cannot demote or disable your own account" });
  }
  if (target.role === "admin" && target.status === "active"
    && (changes.role === "user" || changes.status === "disabled")) {
    const activeAdmins = await User.countDocuments({ role: "admin", status: "active" });
    if (activeAdmins <= 1) return res.status(400).json({ message: "The last active administrator cannot be demoted or disabled" });
  }
  const previousRole = target.role;
  const previousStatus = target.status;
  const roleChanged = changes.role !== undefined && changes.role !== previousRole;
  const statusChanged = changes.status !== undefined && changes.status !== previousStatus;
  const disabled = changes.status === "disabled" && previousStatus !== "disabled";
  Object.assign(target, changes);
  await target.save();
  const logger = req.app.locals.services?.logger;
  if (roleChanged) {
    securityLog("admin.role.changed", {
      userId: req.user._id,
      targetUserId: target._id,
      oldRole: previousRole,
      newRole: target.role,
      ip: req.ip,
      requestId: req.id,
    }, logger);
  }
  if (statusChanged) {
    securityLog("admin.user.status.changed", {
      userId: req.user._id,
      targetUserId: target._id,
      oldStatus: previousStatus,
      newStatus: target.status,
      ip: req.ip,
      requestId: req.id,
    }, logger);
  }
  if (roleChanged || disabled) {
    req.app.locals.services?.realtime?.disconnectUser(
      String(target._id),
      disabled ? "account_disabled" : "role_changed",
    );
  }
  return res.json({
    user: {
      id: String(target._id),
      name: target.name,
      email: target.email,
      role: target.role,
      status: target.status,
    },
  });
}
