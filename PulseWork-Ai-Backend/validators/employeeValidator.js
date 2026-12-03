const { z } = require("zod");

const employeeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  department: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(100),
});

module.exports = { employeeSchema };
