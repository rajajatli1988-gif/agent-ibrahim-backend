import "./utils/env.js";
import express from "express";
import helmet from "helmet";
import { corsMiddleware } from "./middleware/cors.js";
import { logger } from "./middleware/logger.js";
import { requireAuth } from "./middleware/auth.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import { errorHandler } from "./middleware/errorHandler.js";
import propertyRoutes from "./routes/properties.js";
import branchRoutes from "./routes/branches.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Allow the server to understand JSON in request bodies
app.use(express.json({ limit: "10kb" }));

// Set security HTTP headers
app.use(helmet());

// CORS policy
app.use(corsMiddleware);

// Log every request (before auth, so 401s are logged too)
app.use(logger);

// Public health check (no auth required)
app.get("/health", (req, res) => {
  res.json({ success: true, status: "ok", uptime: process.uptime() });
});

// Rate limit all /api routes (before auth)
app.use("/api", apiLimiter);

// All /api routes require authentication
app.use("/api", requireAuth);

// Mount routes
app.use("/api/properties", propertyRoutes);
app.use("/api/branches", branchRoutes);

// Global error handler (must be after routes)
app.use(errorHandler);

// Start the server
const server = app.listen(PORT, () => {
  console.log(`Agent Ibrahim API running at http://localhost:${PORT}`);
});

// Graceful shutdown
function shutdown() {
  console.log("Shutting down gracefully...");
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
  shutdown();
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
  shutdown();
});
