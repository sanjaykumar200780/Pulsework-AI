const express = require("express");
const { listUsers, updateUserRole } = require("../controllers/adminController");
const protect = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/requireAdmin");
const validate = require("../middleware/validateMiddleware");
const { updateRoleSchema } = require("../validators/adminValidator");

const router = express.Router();

router.use(protect, requireAdmin);
router.get("/users", listUsers);
router.patch("/users/:id/role", validate(updateRoleSchema), updateUserRole);

module.exports = router;
