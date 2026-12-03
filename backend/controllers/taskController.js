const Task = require("../model/Task");

// POST /api/tasks  - create a new task
const createTask = async (req, res) => {
  const task = await Task.create({ ...req.body, createdBy: req.user.id });
  res.status(201).json(task);
};

// GET /api/tasks  - all tasks of the logged-in user (newest first)
const getTasks = async (req, res) => {
  const tasks = await Task.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
  res.json(tasks);
};

// PATCH /api/tasks/:id  - edit a task or change its status
const updateTask = async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, createdBy: req.user.id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, createdBy: req.user.id });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task deleted" });
};

// GET /api/tasks/stats  - numbers for the dashboard cards
const getStats = async (req, res) => {
  const tasks = await Task.find({ createdBy: req.user.id });
  const today = new Date().toLocaleDateString("en-CA");

  res.json({
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "To Do").length,
    inProgress: tasks.filter((t) => t.status === "In Progress").length,
    completed: tasks.filter((t) => t.status === "Done").length,
    overdue: tasks.filter((t) => t.status !== "Done" && t.dueDate < today).length,
    byPriority: {
      Low: tasks.filter((t) => t.priority === "Low").length,
      Medium: tasks.filter((t) => t.priority === "Medium").length,
      High: tasks.filter((t) => t.priority === "High").length,
    },
  });
};

module.exports = { createTask, getTasks, updateTask, deleteTask, getStats };
