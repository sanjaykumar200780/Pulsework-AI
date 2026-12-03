import { Router } from "express";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import { userRoleUpdateSchema, userStatusUpdateSchema, userUpdateSchema } from "../validators/schemas.js";
import { listUsers, updateUser } from "../controllers/adminController.js";

const adminRouter = Router();
adminRouter.use(authenticate, authorize("users:manage"));
adminRouter.get("/users", listUsers);
adminRouter.patch("/users/:id", validate(userUpdateSchema), updateUser);
adminRouter.patch("/users/:id/role", validate(userRoleUpdateSchema), updateUser);
adminRouter.patch("/users/:id/status", validate(userStatusUpdateSchema), updateUser);

export default adminRouter;
