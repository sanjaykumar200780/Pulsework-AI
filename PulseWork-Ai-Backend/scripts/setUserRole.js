import mongoose from "mongoose";
import User from "../model/User.js";
import { connectDB } from "../config/dbConfig.js";

const [email, role] = process.argv.slice(2);
if (!email || !["user", "admin"].includes(role)) {
  console.error("Usage: npm run user:set-role -- <email> <user|admin>");
  process.exitCode = 1;
} else {
  try {
    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) throw new Error("User not found");
    if (user.status !== "active" && role === "admin") throw new Error("Enable the user before granting administrator access");
    if (user.role === "admin" && role === "user") {
      const activeAdmins = await User.countDocuments({ role: "admin", status: "active" });
      if (activeAdmins <= 1) throw new Error("The last active administrator cannot be demoted");
    }
    user.role = role;
    await user.save();
    console.info("User role updated");
  } catch (error) {
    console.error("Could not update user role", { name: error.name });
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
