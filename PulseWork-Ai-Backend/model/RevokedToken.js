import mongoose from "mongoose";

const revokedTokenSchema = new mongoose.Schema({
  tokenHash: {
    type: String,
    required: true,
    unique: true,
    immutable: true,
    match: /^[a-f0-9]{64}$/,
  },
  expiresAt: { type: Date, required: true },
}, { timestamps: true });

revokedTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.RevokedToken || mongoose.model("RevokedToken", revokedTokenSchema);
