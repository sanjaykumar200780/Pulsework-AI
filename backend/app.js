const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");

const corsConfig = require("./config/corsConfig");
const helmetConfig = require("./config/helmetConfig");
const { cloudinary, isCloudinaryConfigured } = require("./config/cloudinaryConfig");
const authRouter = require("./routes/authRouter");
const taskRouter = require("./routes/taskRouter");
const employeeRouter = require("./routes/employeeRouter");
const uploadRouter = require("./routes/uploadRouter");
const adminRouter = require("./routes/adminRouter");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.use(helmet(helmetConfig)); // security headers
app.use(cors(corsConfig)); // allow our React app
app.use(express.json()); // read JSON sent by the frontend

app.get("/", (req, res) => res.json({ message: "PulseWork AI backend is running" }));
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});
app.get("/api/health/dependencies", async (req, res) => {
  const dependencies = {
    mongodb: mongoose.connection.readyState === 1 ? "connected" : "unavailable",
    cloudinary: "not_configured",
  };

  if (isCloudinaryConfigured()) {
    try {
      await cloudinary.api.ping();
      dependencies.cloudinary = "connected";
    } catch (error) {
      console.error("Cloudinary health check failed:", error.message);
      dependencies.cloudinary = "unavailable";
    }
  }

  const healthy = dependencies.mongodb === "connected" && dependencies.cloudinary === "connected";
  res.status(healthy ? 200 : 503).json({ status: healthy ? "ok" : "degraded", dependencies });
});

app.use("/api/auth", authRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/employees", employeeRouter);
app.use("/api/uploads", uploadRouter);
app.use("/api/admin", adminRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
