import { noRealtime } from "./realtime.js";

const startOfDay = (date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
const uniqueUsers = (users) => [...new Map(users.filter(Boolean).map((user) => [String(user._id || user), user])).values()];

async function insertNotification(Notification, notification, realtime = noRealtime) {
  try {
    const result = await Notification.updateOne(
      { user: notification.user, eventKey: notification.eventKey },
      { $setOnInsert: notification },
      { upsert: true },
    );
    if (!result?.upsertedCount) return false;
    const created = result.upsertedId
      ? await Notification.findById(result.upsertedId).lean()
      : await Notification.findOne({ user: notification.user, eventKey: notification.eventKey }).lean();
    if (created) {
      realtime.emitToUser(notification.user, "notification:new", created);
    }
    return true;
  } catch (error) {
    if (error?.code !== 11000) throw error;
    return false;
  }
}

export async function notifyAssignment({ Task, Employee, Notification }, task, realtime = noRealtime) {
  if (!task.assignedEmployee) return;
  const employee = await Employee.findById(task.assignedEmployee).select("user active");
  if (!employee?.active || !employee.user || String(employee.user) === String(task.createdBy)) return;
  await insertNotification(Notification, {
    user: employee.user,
    task: task._id,
    type: "assignment",
    eventKey: `assignment:${task._id}`,
    title: "A task was assigned to you",
    message: task.title,
  }, realtime);
}

export async function notifyCompletion({ Employee, Notification }, task, realtime = noRealtime) {
  const recipients = [task.createdBy];
  if (task.assignedEmployee) {
    const employee = await Employee.findById(task.assignedEmployee).select("user active");
    if (employee?.active && employee.user) recipients.push(employee.user);
  }
  await Promise.all(uniqueUsers(recipients).map((user) => insertNotification(Notification, {
    user,
    task: task._id,
    type: "completion",
    eventKey: `completion:${task._id}`,
    title: "A task was completed",
    message: task.title,
  }, realtime)));
}

export async function generateDeadlineNotifications({ Task, Employee, Notification }, now = new Date(), realtime = noRealtime) {
  const today = startOfDay(now);
  const tomorrow = new Date(today.getTime() + 86400000);
  const soon = await Task.find({
    status: { $ne: "Completed" },
    dueDate: { $gte: today, $lt: tomorrow },
  }).select("_id title createdBy assignedEmployee dueDate");
  const overdue = await Task.find({
    status: { $ne: "Completed" },
    dueDate: { $lt: today },
  }).select("_id title createdBy assignedEmployee dueDate");

  for (const [type, tasks] of [["upcoming_deadline", soon], ["overdue", overdue]]) {
    await Promise.all(tasks.map(async (task) => {
      const recipients = [task.createdBy];
      if (task.assignedEmployee) {
        const employee = await Employee.findById(task.assignedEmployee).select("user active");
        if (employee?.active && employee.user) recipients.push(employee.user);
      }
      const eventDay = today.toISOString().slice(0, 10);
      await Promise.all(uniqueUsers(recipients).map((user) => insertNotification(Notification, {
        user,
        task: task._id,
        type,
        eventKey: `${type}:${task._id}:${eventDay}`,
        title: type === "overdue" ? "A task is overdue" : "A task is due soon",
        message: task.title,
      }, realtime)));
    }));
  }
  return { upcoming: soon.length, overdue: overdue.length };
}
