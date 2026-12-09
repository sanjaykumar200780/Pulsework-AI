import { z } from "zod";

export const TASK_STATUSES = ["Pending", "In Progress", "Completed"];
export const TASK_PRIORITIES = ["Low", "Medium", "High"];

const utf8Encoder = new TextEncoder();
const utf8ByteLength = (value) => utf8Encoder.encode(value).length;

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid identifier");
const optionalObjectId = z.union([z.literal(""), objectId]).nullable().optional();
const email = z.email("Enter a valid email address").max(254, "Email must be at most 254 characters").transform((value) => value.trim().toLowerCase());
const password = z.string()
  .min(10, "Password must be at least 10 characters")
  .refine((value) => utf8ByteLength(value) <= 72, "Password must be no more than 72 UTF-8 bytes");
const isoDate = z.iso.date("Enter a valid date");

export const loginSchema = z.object({
  email,
  password: z.string()
    .min(1, "Password is required")
    .refine((value) => utf8ByteLength(value) <= 72, "Invalid credentials"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name must be at most 100 characters"),
  email,
  password,
});

export const taskStatusSchema = z.enum(TASK_STATUSES);
export const taskPrioritySchema = z.enum(TASK_PRIORITIES);

export const taskEditorSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(160, "Title must be at most 160 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000, "Description must be at most 5000 characters"),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  dueDate: isoDate,
  assignedEmployee: optionalObjectId,
  team: optionalObjectId,
});

export function getTaskEditorSchema({ isNew, canManage, minDueDate }) {
  if (!isNew && !canManage) {
    return z.object({ status: taskStatusSchema });
  }
  if (isNew && minDueDate) {
    return taskEditorSchema.refine((value) => value.dueDate >= minDueDate, {
      message: "Due date cannot be in the past",
      path: ["dueDate"],
    });
  }
  return taskEditorSchema;
}
