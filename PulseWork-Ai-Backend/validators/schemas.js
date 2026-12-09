import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid identifier");
const email = z.email().max(254).transform((value) => value.trim().toLowerCase());
const password = z.string()
  .min(10, "Password must be at least 10 characters")
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Password must be no more than 72 UTF-8 bytes");
const isoDate = z.iso.date();

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email,
    password,
  }).strict(),
});

export const loginSchema = z.object({
  body: z.object({
    email,
    password: z.string().min(1).refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Invalid credentials"),
  }).strict(),
});

export const taskCreateSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().min(10).max(5000),
    status: z.enum(["Pending", "In Progress", "Completed"]).optional(),
    priority: z.enum(["Low", "Medium", "High"]).optional(),
    dueDate: isoDate,
    assignedEmployee: objectId.nullable().optional(),
    team: objectId.nullable().optional(),
  }).strict(),
});

export const taskUpdateSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(3).max(160).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    status: z.enum(["Pending", "In Progress", "Completed"]).optional(),
    priority: z.enum(["Low", "Medium", "High"]).optional(),
    dueDate: isoDate.optional(),
    assignedEmployee: objectId.nullable().optional(),
    team: objectId.nullable().optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, "Provide at least one field to update"),
});

export const employeeSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email,
    department: z.string().trim().min(2).max(100),
    title: z.string().trim().min(2).max(100),
    user: objectId.nullable().optional(),
    active: z.boolean().optional(),
  }).strict(),
});

export const employeeUpdateSchema = z.object({
  params: z.object({ id: objectId }),
  body: employeeSchema.shape.body.partial().refine((value) => Object.keys(value).length > 0, "Provide at least one field to update"),
});

export const userUpdateSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    role: z.enum(["user", "admin"]).optional(),
    status: z.enum(["active", "disabled"]).optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, "Provide a role or status"),
});

export const userRoleUpdateSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({ role: z.enum(["user", "admin"]) }).strict(),
});

export const userStatusUpdateSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({ status: z.enum(["active", "disabled"]) }).strict(),
});

export const teamSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    members: z.array(objectId).max(200).default([]),
    active: z.boolean().optional(),
  }).strict(),
});

export const teamUpdateSchema = z.object({
  params: z.object({ id: objectId }),
  body: teamSchema.shape.body.partial().refine((value) => Object.keys(value).length > 0, "Provide at least one field to update"),
});

export const availableTeamUsersQuerySchema = z.object({
  query: z.object({ teamId: objectId.optional() }).strict(),
});

export const aiDescriptionSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(160),
    context: z.string().trim().max(5000).default(""),
  }).strict(),
});

export const aiPlanSchema = z.object({
  body: z.object({
    prompt: z.string().trim().min(10).max(20000).optional(),
    projectTitle: z.string().trim().min(2).max(160).optional(),
  }).strict(),
});

export const generatedDescriptionSchema = z.object({
  description: z.string().trim().min(10).max(5000),
});

export const generatedPlanSchema = z.object({
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().min(10).max(2000),
  tasks: z.array(z.object({
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().min(10).max(5000),
    status: z.literal("Pending").default("Pending"),
    priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
    dueDate: isoDate.optional(),
  }).strict()).min(1).max(100),
}).strict();

export { objectId };
