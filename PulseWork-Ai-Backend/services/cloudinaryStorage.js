import { randomUUID } from "node:crypto";
import { cloudinary, configureCloudinary, isCloudinaryConfigured } from "../config/cloudinaryConfig.js";

function storageNotConfiguredError() {
  const error = new Error("File storage is not configured");
  error.statusCode = 503;
  error.publicMessage = "File storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the backend .env file.";
  return error;
}

export async function uploadBuffer(buffer, { filename, mimeType }) {
  if (!isCloudinaryConfigured()) throw storageNotConfiguredError();
  configureCloudinary();
  const resourceType = mimeType.startsWith("image/") ? "image" : "raw";
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: "pulsework-workforce",
      resource_type: resourceType,
      public_id: randomUUID(),
      filename_override: filename,
      use_filename: false,
      unique_filename: true,
    }, (error, result) => {
      if (error) return reject(error);
      return resolve({
        cloudinaryId: result.public_id,
        secureUrl: result.secure_url,
        resourceType: result.resource_type,
        bytes: result.bytes,
      });
    });
    stream.end(buffer);
  });
}

export async function deleteStoredFile(cloudinaryId, resourceType) {
  if (!isCloudinaryConfigured()) throw storageNotConfiguredError();
  configureCloudinary();
  await cloudinary.uploader.destroy(cloudinaryId, { resource_type: resourceType });
}

export async function fetchStoredFile(url) {
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "error" });
  } catch {
    const error = new Error("Stored file service is unavailable");
    error.statusCode = 502;
    error.publicMessage = "Unable to retrieve the stored file";
    throw error;
  }
  if (!response.ok) throw new Error("Unable to retrieve stored file");
  return response;
}
