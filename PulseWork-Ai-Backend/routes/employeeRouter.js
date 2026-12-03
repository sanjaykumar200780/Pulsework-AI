import { Router } from "express";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import { employeeSchema, employeeUpdateSchema, objectId } from "../validators/schemas.js";
import { createEmployee, deleteEmployee, listEmployees, updateEmployee } from "../controllers/employeeController.js";
import { z } from "zod";

const idParams = z.object({ params: z.object({ id: objectId }) });
const employeeRouter = Router();
employeeRouter.use(authenticate);
employeeRouter.get("/", authorize("employees:read"), listEmployees);
employeeRouter.post("/", authorize("employees:manage"), validate(employeeSchema), createEmployee);
employeeRouter.patch("/:id", authorize("employees:manage"), validate(employeeUpdateSchema), updateEmployee);
employeeRouter.delete("/:id", authorize("employees:manage"), validate(idParams), deleteEmployee);

export default employeeRouter;
