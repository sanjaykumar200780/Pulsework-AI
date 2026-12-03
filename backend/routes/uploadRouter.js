const express = require("express");
const {
  listFiles,
  uploadFile,
  downloadFile,
  deleteFile,
} = require("../controllers/uploadController");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.use(protect);
router.get("/", listFiles);
router.post("/", upload.single("file"), uploadFile);
router.get("/:id/download", downloadFile);
router.delete("/:id", deleteFile);

module.exports = router;
