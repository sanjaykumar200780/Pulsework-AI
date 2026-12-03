const configuredOrigins = process.env.CORS_ORIGINS || process.env.CLIENT_URL;
const allowedOrigins = configuredOrigins
  ? configuredOrigins.split(",").map((origin) => origin.trim()).filter(Boolean)
  : ["http://localhost:5173"];

const corsConfig = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin is not allowed by CORS"));
  },
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

module.exports = corsConfig;
