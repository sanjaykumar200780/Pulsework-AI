async function validateLinkedUser(User, userId) {
  if (!userId) return null;
  const user = await User.findOne({ _id: userId, status: "active" }).select("_id");
  if (!user) return false;
  return user;
}

export async function listEmployees(req, res) {
  const { Employee } = req.app.locals.models;
  const query = req.user.role === "admin" ? {} : { active: true };
  const employees = await Employee.find(query).select("name email department title active user createdAt").sort({ name: 1 }).lean();
  return res.json({ employees });
}

export async function createEmployee(req, res) {
  const { Employee, User } = req.app.locals.models;
  const body = req.validated.body;
  if (body.user) {
    const linkedUser = await validateLinkedUser(User, body.user);
    if (!linkedUser) return res.status(400).json({ message: "Employee must link to an active user account" });
    if (await Employee.exists({ user: body.user })) {
      return res.status(409).json({ message: "This user account is already linked to an employee profile" });
    }
  }
  const employee = await Employee.create(body);
  return res.status(201).json({ employee });
}

export async function updateEmployee(req, res) {
  const { Employee, User } = req.app.locals.models;
  const employee = await Employee.findById(req.validated.params.id);
  if (!employee) return res.status(404).json({ message: "Employee not found" });
  const body = req.validated.body;
  if (Object.hasOwn(body, "user") && body.user) {
    const linkedUser = await validateLinkedUser(User, body.user);
    if (!linkedUser) return res.status(400).json({ message: "Employee must link to an active user account" });
    if (await Employee.exists({ user: body.user, _id: { $ne: employee._id } })) {
      return res.status(409).json({ message: "This user account is already linked to an employee profile" });
    }
  }
  Object.assign(employee, body);
  await employee.save();
  return res.json({ employee });
}

export async function deleteEmployee(req, res) {
  const { Employee, Task, Team } = req.app.locals.models;
  const id = req.validated.params.id;
  const employee = await Employee.findById(id);
  if (!employee) return res.status(404).json({ message: "Employee not found" });
  if (await Task.exists({ assignedEmployee: id })) {
    return res.status(409).json({ message: "Employee has task history; deactivate the profile instead" });
  }
  await Team.updateMany({ members: id }, { $pull: { members: id } });
  await employee.deleteOne();
  return res.json({ message: "Employee deleted" });
}
