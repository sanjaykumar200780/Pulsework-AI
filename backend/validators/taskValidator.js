const { z } = require("zod");

// Today's date as YYYY-MM-DD
const today = () => new Date().toLocaleDateString("en-CA");

const createTaskSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters").max(500),
  assignedTo: z.string().min(1, "Please select an employee"),
  priority: z.enum(["Low", "Medium", "High"], "Priority must be Low, Medium or High"),
  dueDate: z
    .string()
    .min(1, "Please select a due date")
    .refine((date) => date >= today(), "Due date cannot be in the past"),
});

// For updates: every field is optional, and status can be changed too
const updateTaskSchema = createTaskSchema
  .partial()
  .extend({ status: z.enum(["To Do", "In Progress", "Done"]).optional() });

module.exports = { createTaskSchema, updateTaskSchema };
