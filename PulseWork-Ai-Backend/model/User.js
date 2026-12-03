import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["user", "admin"], default: "user", required: true },
  status: { type: String, enum: ["active", "disabled"], default: "active", required: true },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", userSchema);
