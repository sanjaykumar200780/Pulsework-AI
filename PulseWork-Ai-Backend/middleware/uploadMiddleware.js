import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import { getConfig } from "../config/envConfig.js";

export const allowedMimeTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: getConfig().uploadMaxBytes, files: 1 },
});

export const receiveUpload = upload.single("file");

export async function validateFileSignature(req, res, next) {
  if (!req.file) return res.status(400).json({ message: "Choose a file to upload" });
  try {
    const detected = await fileTypeFromBuffer(req.file.buffer);
    if (!detected || !allowedMimeTypes.has(detected.mime) || detected.mime !== req.file.mimetype) {
      return res.status(415).json({ message: "File type is not allowed or does not match its content" });
    }
    req.file.detectedMime = detected.mime;
    return next();
  } catch (error) {
    return next(error);
  }
}

export async function validateOptionalFileSignature(req, res, next) {
  if (!req.file) return next();
  return validateFileSignature(req, res, next);
}
