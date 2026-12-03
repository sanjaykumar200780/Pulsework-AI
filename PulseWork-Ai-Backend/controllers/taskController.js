import { hasPermission } from "../config/permissions.js";
import { notifyAssignment, notifyCompletion } from "../services/notifications.js";

async function taskScope(req) {
  if (hasPermission(req.user.role, "tasks:manage_all")) return {};
  const { Employee, Team } = req.app.locals.models;
  const employeeIds = await Employee.find({ user: req.user._id, active: true }).distinct("_id");
  const teamIds = await Team.find({ members: { $in: employeeIds }, active: true }).distinct("_id");
  return {
    $or: [
      { createdBy: req.user._id },
      { assignedEmployee: { $in: employeeIds } },
      { team: { $in: teamIds } },
    ],
  };
}

async function loadScopedTask(req, id) {
  const Task = req.app.locals.models.Task;
  return Task.findOne({ _id: id, ...(await taskScope(req)) });
}

async function validateTaskRelations(req, values) {
  const { Employee, Team } = req.app.locals.models;
  if (Object.hasOwn(values, "assignedEmployee") && values.assignedEmployee) {
    const employee = await Employee.findOne({ _id: values.assignedEmployee, active: true }).populate("user", "status");
    if (!employee || !employee.user || employee.user.status !== "active") {
      return "Assigned employee must have an active linked user account";
    }
  }
  if (Object.hasOwn(values, "team") && values.team) {
    const team = await Team.findOne({ _id: values.team, active: true });
    if (!team) return "Team not found";
    if (req.user.role !== "admin") {
      const { Employee: EmployeeModel } = req.app.locals.models;
      const memberIds = await EmployeeModel.find({ user: req.user._id, active: true }).distinct("_id");
      if (!team.members.some((member) => memberIds.some((id) => String(id) === String(member)))) {
        return "Team not found";
      }
    }
  }
  return null;
}

async function populateTask(Task, task) {
  return Task.findById(task._id)
    .populate("createdBy", "name email")
    .populate("assignedEmployee", "name title department active")
    .populate("team", "name active")
    .lean();
}

export async function listTasks(req, res) {
  const { Task } = req.app.locals.models;
  const tasks = await Task.find(await taskScope(req))
    .populate("createdBy", "name email")
    .populate("assignedEmployee", "name title department active")
    .populate("team", "name active")
    .sort({ dueDate: 1, createdAt: -1 })
    .lean();
  return res.json({ tasks });
}

export async function createTask(req, res) {
  const { Task } = req.app.locals.models;
  const values = req.validated.body;
  const relationError = await validateTaskRelations(req, values);
  if (relationError) return res.status(400).json({ message: relationError });
  const task = await Task.create({
    ...values,
    dueDate: new Date(`${values.dueDate}T00:00:00.000Z`),
    createdBy: req.user._id,
    assignedEmployee: values.assignedEmployee || null,
    team: values.team || null,
  });
  await notifyAssignment(req.app.locals.models, task);
  return res.status(201).json({ task: await populateTask(Task, task) });
}

export async function updateTask(req, res) {
  const { Task } = req.app.locals.models;
  const { id } = req.validated.params;
  const task = await loadScopedTask(req, id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  const isAdmin = hasPermission(req.user.role, "tasks:manage_all");
  const isOwner = String(task.createdBy) === String(req.user._id);
  const isAssignee = task.assignedEmployee
    ? await req.app.locals.models.Employee.exists({ _id: task.assignedEmployee, user: req.user._id, active: true })
    : false;
  const values = req.validated.body;
  if (!isAdmin && !isOwner) {
    if (!isAssignee || Object.keys(values).some((key) => key !== "status")) {
      return res.status(404).json({ message: "Task not found" });
    }
  }
  const relationError = await validateTaskRelations(req, values);
  if (relationError) return res.status(400).json({ message: relationError });
  const wasCompleted = task.status === "Completed";
  const previousAssignee = task.assignedEmployee ? String(task.assignedEmployee) : null;
  Object.assign(task, values);
  if (values.dueDate) task.dueDate = new Date(`${values.dueDate}T00:00:00.000Z`);
  await task.save();
  if (values.assignedEmployee && String(values.assignedEmployee) !== previousAssignee) {
    await notifyAssignment(req.app.locals.models, task);
  }
  if (!wasCompleted && task.status === "Completed") await notifyCompletion(req.app.locals.models, task);
  return res.json({ task: await populateTask(Task, task) });
}

export async function deleteTask(req, res) {
  const { Task } = req.app.locals.models;
  const task = await loadScopedTask(req, req.validated.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  if (req.user.role !== "admin" && String(task.createdBy) !== String(req.user._id)) {
    return res.status(404).json({ message: "Task not found" });
  }
  await task.deleteOne();
  return res.json({ message: "Task deleted" });
}

export async function getStats(req, res) {
  const { Task } = req.app.locals.models;
  const tasks = await Task.find(await taskScope(req)).select("status priority dueDate").lean();
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return res.json({
    total: tasks.length,
    pending: tasks.filter((task) => task.status === "Pending").length,
    inProgress: tasks.filter((task) => task.status === "In Progress").length,
    completed: tasks.filter((task) => task.status === "Completed").length,
    overdue: tasks.filter((task) => task.status !== "Completed" && task.dueDate < today).length,
    byPriority: Object.fromEntries(["Low", "Medium", "High"].map((priority) => [
      priority,
      tasks.filter((task) => task.priority === priority).length,
    ])),
  });
}
