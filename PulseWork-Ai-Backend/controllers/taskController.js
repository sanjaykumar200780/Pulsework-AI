import { hasPermission } from "../config/permissions.js";
import { notifyAssignment, notifyCompletion } from "../services/notifications.js";
import { securityLog } from "../services/securityLog.js";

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
    if (!hasPermission(req.user.role, "teams:manage")) {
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
    .populate("assignedEmployee", "name title department active user")
    .populate("team", "name active")
    .lean();
}

async function taskNonAdminRecipients(models, task) {
  const { Employee, User } = models;
  const candidateIds = new Set();
  const creatorId = task.createdBy?._id || task.createdBy;
  if (creatorId) candidateIds.add(String(creatorId));

  const assignedEmployeeId = task.assignedEmployee?._id || task.assignedEmployee;
  if (assignedEmployeeId) {
    const employee = await Employee.findOne({ _id: assignedEmployeeId, active: true }).select("user").lean();
    if (employee?.user) candidateIds.add(String(employee.user));
  }

  if (!candidateIds.size) return [];
  const users = await User.find({ _id: { $in: [...candidateIds] }, status: "active" }).select("role").lean();
  return users.filter((user) => user.role !== "admin").map((user) => String(user._id));
}

function emitTaskEventToRecipients(realtime, recipientIds, event, payload) {
  if (!realtime) return;
  realtime.emitToAdmins(event, payload);
  for (const userId of recipientIds) {
    realtime.emitToUser(userId, event, payload);
  }
}

export async function listTasks(req, res) {
  const { Task } = req.app.locals.models;
  const tasks = await Task.find(await taskScope(req))
    .populate("createdBy", "name email")
    .populate("assignedEmployee", "name title department active user")
    .populate("team", "name active")
    .sort({ dueDate: 1, createdAt: -1 })
    .lean();
  return res.json({ tasks });
}

export async function createTask(req, res) {
  const { Task } = req.app.locals.models;
  const values = req.validated.body;
  if (values.assignedEmployee && !hasPermission(req.user.role, "tasks:assign")) {
    return res.status(403).json({ message: "Only admins can assign tasks to employees" });
  }
  const relationError = await validateTaskRelations(req, values);
  if (relationError) return res.status(400).json({ message: relationError });
  const task = await Task.create({
    ...values,
    dueDate: new Date(`${values.dueDate}T00:00:00.000Z`),
    createdBy: req.user._id,
    assignedEmployee: values.assignedEmployee || null,
    team: values.team || null,
  });
  const realtime = req.app.locals.services?.realtime;
  await notifyAssignment(req.app.locals.models, task, realtime);
  const serializedTask = await populateTask(Task, task);
  const recipientIds = await taskNonAdminRecipients(req.app.locals.models, task);
  emitTaskEventToRecipients(realtime, recipientIds, "task:created", serializedTask);
  securityLog("task.created", {
    userId: req.user._id,
    taskId: String(task._id),
    ip: req.ip,
    requestId: req.id,
  }, req.app.locals.services?.logger);
  return res.status(201).json({ task: serializedTask });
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
  if (Object.hasOwn(values, "assignedEmployee")
    && !hasPermission(req.user.role, "tasks:assign")
    && (values.assignedEmployee || task.assignedEmployee)) {
    return res.status(403).json({ message: "Only admins can assign tasks to employees" });
  }
  const relationError = await validateTaskRelations(req, values);
  if (relationError) return res.status(400).json({ message: relationError });
  const wasCompleted = task.status === "Completed";
  const previousAssignee = task.assignedEmployee ? String(task.assignedEmployee) : null;
  Object.assign(task, values);
  if (values.dueDate) task.dueDate = new Date(`${values.dueDate}T00:00:00.000Z`);
  await task.save();
  const realtime = req.app.locals.services?.realtime;
  if (values.assignedEmployee && String(values.assignedEmployee) !== previousAssignee) {
    await notifyAssignment(req.app.locals.models, task, realtime);
  }
  const completedNow = !wasCompleted && task.status === "Completed";
  if (completedNow) await notifyCompletion(req.app.locals.models, task, realtime);
  const serializedTask = await populateTask(Task, task);
  const recipientIds = await taskNonAdminRecipients(req.app.locals.models, task);
  emitTaskEventToRecipients(realtime, recipientIds, "task:updated", serializedTask);
  const logger = req.app.locals.services?.logger;
  securityLog("task.updated", {
    userId: req.user._id,
    taskId: String(task._id),
    ip: req.ip,
    requestId: req.id,
  }, logger);
  if (completedNow) {
    securityLog("task.completed", {
      userId: req.user._id,
      taskId: String(task._id),
      ip: req.ip,
      requestId: req.id,
    }, logger);
  }
  return res.json({ task: serializedTask });
}

export async function deleteTask(req, res) {
  const { Task } = req.app.locals.models;
  const task = await loadScopedTask(req, req.validated.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  if (!hasPermission(req.user.role, "tasks:manage_all") && String(task.createdBy) !== String(req.user._id)) {
    return res.status(404).json({ message: "Task not found" });
  }
  const taskId = String(task._id);
  const recipientIds = await taskNonAdminRecipients(req.app.locals.models, task);
  await task.deleteOne();
  emitTaskEventToRecipients(req.app.locals.services?.realtime, recipientIds, "task:deleted", { id: taskId });
  securityLog("task.deleted", {
    userId: req.user._id,
    taskId,
    ip: req.ip,
    requestId: req.id,
  }, req.app.locals.services?.logger);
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
