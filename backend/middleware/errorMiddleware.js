// Route not found (wrong URL)
const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Any error thrown inside a controller ends up here
const errorHandler = (err, req, res, _next) => {
  console.error(err);

  if (err.name === "MulterError") {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  if (err.message === "Origin is not allowed by CORS") {
    return res.status(403).json({ message: err.message });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid id" });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "This email is already registered" });
  }
  res.status(500).json({ message: "Something went wrong on the server" });
};

module.exports = { notFound, errorHandler };
