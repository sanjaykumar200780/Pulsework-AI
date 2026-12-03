import { Router } from "express";
import { z } from "zod";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import { objectId } from "../validators/schemas.js";
import { deleteFile, downloadFile, listFiles, uploadFile } from "../controllers/uploadController.js";
import { receiveUpload, validateFileSignature } from "../middleware/uploadMiddleware.js";

const idParams = z.object({ params: z.object({ id: objectId }) });
const uploadRouter = Router();
uploadRouter.use(authenticate, authorize("files:own"));
uploadRouter.get("/", listFiles);
uploadRouter.post("/", receiveUpload, validateFileSignature, uploadFile);
uploadRouter.get("/:id/download", validate(idParams), downloadFile);
uploadRouter.delete("/:id", validate(idParams), deleteFile);

export default uploadRouter;
