import express from "express";
import { requireAuth } from "./middleware/auth.js";
import propertyRoutes from "./routes/properties.js";
import branchRoutes from "./routes/branches.js";

const app = express();
const PORT = 3000;

// Allow the server to understand JSON in request bodies
app.use(express.json());

// All /api routes require authentication
app.use("/api", requireAuth);

// Mount routes
app.use("/api/properties", propertyRoutes);
app.use("/api/branches", branchRoutes);

// Start the server
app.listen(PORT, () => {
  console.log(`Agent Ibrahim API running at http://localhost:${PORT}`);
});
