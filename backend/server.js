require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");
const { createLogger, transports, format } = require("winston");

const app = express();
const PORT = process.env.PORT || 5000;

// ── Winston Logger (ELK-ready JSON logs) ─────────────────────────────────────
const logger = createLogger({
  level: "info",
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  defaultMeta: { service: "shopease-backend" },
  transports: [
    new transports.Console(),
    new transports.File({ filename: "logs/error.log", level: "error" }),
    new transports.File({ filename: "logs/combined.log" }),
  ],
});

// Export logger for use in routes
global.logger = logger;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());
app.use(morgan("combined", {
  stream: { write: (msg) => logger.info(msg.trim(), { type: "http" }) }
}));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth",     require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/cart",     require("./routes/cart"));
app.use("/api/orders",   require("./routes/orders"));

// Health endpoint
app.get("/api/health", (req, res) => {
  const health = {
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime().toFixed(2) + "s",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    service: "shopease-backend",
    version: "1.0.0",
  };
  logger.info("Health check", health);
  res.json(health);
});

// ── MongoDB ───────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/shopease";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    logger.info("MongoDB connected", { uri: MONGO_URI });
    app.listen(PORT, () => logger.info(`ShopEase API running on port ${PORT}`));
  })
  .catch((err) => {
    logger.error("MongoDB connection failed", { error: err.message });
    process.exit(1);
  });

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  logger.error("Unhandled error", { error: err.message, stack: err.stack });
  res.status(500).json({ error: "Internal server error" });
});
