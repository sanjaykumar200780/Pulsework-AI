const File = require("../model/File");
const { cloudinary, isCloudinaryConfigured } = require("../config/cloudinaryConfig");

const listFiles = async (req, res) => {
  const files = await File.find({ uploadedBy: req.user.id })
    .select("-publicId -__v")
    .sort({ createdAt: -1 });
  res.json(files);
};

const uploadFile = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Choose a file to upload" });
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({ message: "File uploads are not configured on this server" });
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "pulsework", resource_type: "auto" },
      (error, uploaded) => (error ? reject(error) : resolve(uploaded))
    );
    stream.end(req.file.buffer);
  });

  let file;
  try {
    file = await File.create({
      filename: req.file.originalname,
      publicId: result.public_id,
      url: result.secure_url,
      resourceType: result.resource_type,
      bytes: result.bytes,
      uploadedBy: req.user.id,
    });
  } catch (error) {
    await cloudinary.uploader
      .destroy(result.public_id, { resource_type: result.resource_type })
      .catch((cleanupError) => {
        console.error("Could not remove unreferenced Cloudinary upload:", cleanupError.message);
      });
    throw error;
  }

  res.status(201).json(file);
};

const downloadFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, uploadedBy: req.user.id });
  if (!file) return res.status(404).json({ message: "File not found" });

  const response = await fetch(file.url);
  if (!response.ok) {
    return res.status(502).json({ message: "Unable to retrieve the stored file" });
  }
  res.setHeader("Content-Type", response.headers.get("content-type") || "application/octet-stream");
  res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(file.filename)}`);
  res.send(Buffer.from(await response.arrayBuffer()));
};

const deleteFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, uploadedBy: req.user.id });
  if (!file) return res.status(404).json({ message: "File not found" });
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({ message: "File storage is not configured on this server" });
  }

  await cloudinary.uploader.destroy(file.publicId, { resource_type: file.resourceType });
  await file.deleteOne();
  res.json({ message: "File deleted" });
};

module.exports = { listFiles, uploadFile, downloadFile, deleteFile };
