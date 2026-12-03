const express = require("express");
const {
  listEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} = require("../controllers/employeeController");
const protect = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/requireAdmin");
const validate = require("../middleware/validateMiddleware");
const { employeeSchema } = require("../validators/employeeValidator");

const router = express.Router();

router.use(protect);
router.get("/", listEmployees);
router.post("/", requireAdmin, validate(employeeSchema), createEmployee);
router.patch("/:id", requireAdmin, validate(employeeSchema.partial()), updateEmployee);
router.delete("/:id", requireAdmin, deleteEmployee);

module.exports = router;
