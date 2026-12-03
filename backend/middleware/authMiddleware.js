const jwt = require("jsonwebtoken");

// Protects a route: the request must carry a valid token.
// The frontend sends:  Authorization: Bearer <token>
const protect = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;

  if (!token) {
    return res.status(401).json({ message: "Please log in first" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id }; // controllers can now use req.user.id
    next();
  } catch {
    return res.status(401).json({ message: "Session expired, please log in again" });
  }
};

module.exports = protect;
