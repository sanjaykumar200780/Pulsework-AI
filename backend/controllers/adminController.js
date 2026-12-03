const User = require("../model/User");

const listUsers = async (req, res) => {
  const users = await User.find().select("name email role createdAt").sort({ createdAt: -1 });
  res.json(users);
};

const updateUserRole = async (req, res) => {
  if (req.params.id === req.user.id && req.body.role !== "admin") {
    return res.status(400).json({ message: "You cannot remove your own administrator role" });
  }

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (user.role === "admin" && req.body.role !== "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      return res.status(400).json({ message: "The last administrator cannot be demoted" });
    }
  }

  user.role = req.body.role;
  await user.save();
  res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
};

module.exports = { listUsers, updateUserRole };
