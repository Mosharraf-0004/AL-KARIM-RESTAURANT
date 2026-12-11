const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const { seedDatabase } = require("./seed/seedData");

const authRoutes = require("./routes/auth.routes");
const menuRoutes = require("./routes/menu.routes");
const orderRoutes = require("./routes/order.routes");
const preferencesRoutes = require("./routes/preferences.routes");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const CLIENT_DIR = path.resolve(__dirname, "..", "client");

app.use(cors());
app.use(express.json());

// API health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Al Karim Restaurant API" });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/preferences", preferencesRoutes);

// 404 for unknown API endpoints
app.use("/api", (_req, res) => {
  res.status(404).json({ message: "API endpoint not found." });
});

// Serve AngularJS 1.5 static frontend assets explicitly from client/
app.use("/src", express.static(path.join(CLIENT_DIR, "src")));
app.use("/css", express.static(path.join(CLIENT_DIR, "css")));
app.use("/images", express.static(path.join(CLIENT_DIR, "images")));
app.use("/lib", express.static(path.join(CLIENT_DIR, "lib")));
app.use("/fonts", express.static(path.join(CLIENT_DIR, "fonts")));

app.get("/", (_req, res) => {
  res.sendFile(path.join(CLIENT_DIR, "index.html"));
});

// Fallback to index.html for browser navigation
app.use((req, res, next) => {
  if (req.method === "GET" && req.accepts("html")) {
    return res.sendFile(path.join(CLIENT_DIR, "index.html"));
  }
  return next();
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("Server error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error.",
  });
});

async function startServer() {
  await connectDB();
  await seedDatabase();
  app.listen(PORT, () => {
    console.log(`Al Karim Restaurant server running at http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });
}

module.exports = app;
