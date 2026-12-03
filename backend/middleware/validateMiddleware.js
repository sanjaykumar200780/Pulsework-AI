// Checks req.body with a Zod schema before the controller runs.
// If something is wrong, it answers with status 400 and the messages.
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return res.status(400).json({ message: errors[0].message, errors });
  }

  req.body = result.data; // only the clean, allowed fields continue
  next();
};

module.exports = validate;
