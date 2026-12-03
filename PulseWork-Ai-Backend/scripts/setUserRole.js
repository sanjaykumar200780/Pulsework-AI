require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../model/User");

const [email, role] = process.argv.slice(2);

async function setUserRole() {
  if (!email || !["user", "admin"].includes(role)) {
    throw new Error("Usage: npm run user:set-role -- <email> <user|admin>");
  }

  const uri = process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pulsework";

  await mongoose.connect(uri);
  try {
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { role },
      { new: true, runValidators: true }
    ).select("name email role");
    if (!user) throw new Error(`No account found for ${email}`);
    console.log(`Updated ${user.email} role to ${user.role}`);
  } finally {
    await mongoose.disconnect();
  }
}

setUserRole().catch((error) => {
  console.error("Role update failed:", error.message);
  process.exitCode = 1;
});
