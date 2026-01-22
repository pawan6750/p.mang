const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const config = require("./config/config");

// ✅ AUTO DB INIT (creates tables automatically)
const initDb = require("./database/initDb");

// Import routes
const authRoutes = require("./routes/auth");
const boardRoutes = require("./routes/boards");
const listRoutes = require("./routes/lists");
const cardRoutes = require("./routes/cards");
const attachmentRoutes = require("./routes/attachments");

const app = express();

// ✅ CORS (works for phone + other systems)
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Serve static frontend (public folder)
app.use(express.static(path.join(__dirname, "public")));

// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/lists", listRoutes);
app.use("/api/cards", cardRoutes);
app.use("/api/attachments", attachmentRoutes);

// ✅ Health check (API)
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Trello-like API is running ✅" });
});

// ✅ Health check (simple)
app.get("/health", (req, res) => {
  res.send("OK ✅");
});

// ✅ Root should open frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ✅ Auto create tables on startup (Railway MySQL)
initDb();

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ✅ Railway-safe PORT + HOST (MOST IMPORTANT)
const PORT = process.env.PORT || config.port || 3000;
const HOST = "0.0.0.0";

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log(`✅ Server is running on http://${HOST}:${PORT}`);
    console.log(`✅ Environment: ${config.env}`);
  });
}

module.exports = app;
