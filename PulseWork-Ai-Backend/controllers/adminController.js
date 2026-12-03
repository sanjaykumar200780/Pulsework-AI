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
  Object.assign(target, changes);
  await target.save();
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
