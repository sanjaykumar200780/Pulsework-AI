const User = require("../model/User");

const requireAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("role");
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Administrator access required" });
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = requireAdmin;
