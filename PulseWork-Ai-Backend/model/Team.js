import mongoose from "mongoose";

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "Employee" }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  active: { type: Boolean, default: true },
}, { timestamps: true });

teamSchema.index({ name: 1, createdBy: 1 }, { unique: true });

export default mongoose.models.Team || mongoose.model("Team", teamSchema);
