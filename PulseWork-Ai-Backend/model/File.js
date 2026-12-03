import mongoose from "mongoose";

const fileSchema = new mongoose.Schema({
  filename: { type: String, required: true, maxlength: 255 },
  mimeType: { type: String, required: true },
  bytes: { type: Number, required: true, min: 1 },
  cloudinaryId: { type: String, required: true, select: false },
  secureUrl: { type: String, required: true, select: false },
  resourceType: { type: String, required: true, select: false },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
}, { timestamps: true });

export default mongoose.models.File || mongoose.model("File", fileSchema);
