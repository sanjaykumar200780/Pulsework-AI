import { Readable } from "node:stream";
import * as defaultStorage from "../services/cloudinaryStorage.js";

function publicFile(file) {
  return {
    id: String(file._id),
    filename: file.filename,
    mimeType: file.mimeType,
    bytes: file.bytes,
    createdAt: file.createdAt,
  };
}

function storage(req) {
  return req.app.locals.services?.cloudinaryStorage || defaultStorage;
}

export async function listFiles(req, res) {
  const { File } = req.app.locals.models;
  const files = await File.find({ uploadedBy: req.user._id }).sort({ createdAt: -1 }).lean();
  return res.json({ files: files.map(publicFile) });
}

export async function uploadFile(req, res) {
  const { File } = req.app.locals.models;
  const stored = await storage(req).uploadBuffer(req.file.buffer, {
    filename: req.file.originalname,
    mimeType: req.file.detectedMime,
  });
  let file;
  try {
    file = await File.create({
      filename: req.file.originalname,
      mimeType: req.file.detectedMime,
      bytes: stored.bytes || req.file.size,
      cloudinaryId: stored.cloudinaryId,
      secureUrl: stored.secureUrl,
      resourceType: stored.resourceType,
      uploadedBy: req.user._id,
    });
  } catch (error) {
    await storage(req).deleteStoredFile(stored.cloudinaryId, stored.resourceType)
      .catch(() => console.error("Could not clean up unreferenced uploaded file"));
    throw error;
  }
  return res.status(201).json({ file: publicFile(file) });
}

export async function downloadFile(req, res) {
  const { File } = req.app.locals.models;
  const file = await File.findOne({ _id: req.params.id, uploadedBy: req.user._id })
    .select("+secureUrl");
  if (!file) return res.status(404).json({ message: "File not found" });
  const response = await storage(req).fetchStoredFile(file.secureUrl);
  res.setHeader("Content-Type", file.mimeType);
  res.setHeader("Content-Length", String(file.bytes));
  res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(file.filename)}`);
  res.setHeader("X-Content-Type-Options", "nosniff");
  return Readable.fromWeb(response.body).pipe(res);
}

export async function deleteFile(req, res) {
  const { File } = req.app.locals.models;
  const file = await File.findOne({ _id: req.params.id, uploadedBy: req.user._id })
    .select("+cloudinaryId +resourceType");
  if (!file) return res.status(404).json({ message: "File not found" });
  await storage(req).deleteStoredFile(file.cloudinaryId, file.resourceType);
  await file.deleteOne();
  return res.json({ message: "File deleted" });
}
