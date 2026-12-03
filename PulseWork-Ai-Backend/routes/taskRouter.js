const express = require("express");
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getStats,
} = require("../controllers/taskController");
const validate = require("../middleware/validateMiddleware");
const protect = require("../middleware/authMiddleware");
const { createTaskSchema, updateTaskSchema } = require("../validators/taskValidator");

const router = express.Router();

router.use(protect); // every task route needs a logged-in user

router.get("/stats", getStats); // keep this above "/:id"
router.get("/", getTasks);
router.post("/", validate(createTaskSchema), createTask);
router.patch("/:id", validate(updateTaskSchema), updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
