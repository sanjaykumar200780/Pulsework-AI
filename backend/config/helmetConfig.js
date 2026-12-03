// Helmet adds safe security headers to every response.
const helmetConfig = {
  // lets the React app (another address) show images from this server later
  crossOriginResourcePolicy: { policy: "cross-origin" },
};

module.exports = helmetConfig;
