import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
  status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending", required: true },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium", required: true },
  dueDate: { type: Date, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  assignedEmployee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", default: null, index: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", default: null, index: true },
}, { timestamps: true });

export default mongoose.models.Task || mongoose.model("Task", taskSchema);
