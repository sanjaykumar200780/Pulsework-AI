import assert from "node:assert/strict";
import { test } from "node:test";
import { uploadBuffer } from "../services/cloudinaryStorage.js";

test("unconfigured file storage returns an actionable error", async () => {
  const keys = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
  const previous = new Map(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) delete process.env[key];

  try {
    await assert.rejects(
      uploadBuffer(Buffer.from("data"), { filename: "file.pdf", mimeType: "application/pdf" }),
      (error) => error.statusCode === 503
        && error.publicMessage.includes("CLOUDINARY_CLOUD_NAME")
        && error.publicMessage.includes("backend .env"),
    );
  } finally {
    for (const key of keys) {
      if (previous.get(key) === undefined) delete process.env[key];
      else process.env[key] = previous.get(key);
    }
  }
});
