import { Router } from "express";
import { createBranch, getAllBranches } from "../branches.js";

const router = Router();

// GET /api/branches → all branches
router.get("/", async (req, res) => {
  const result = await getAllBranches(req.supabase);
  const status = result.success ? 200 : 400;
  res.status(status).json(result);
});

// POST /api/branches → create a new branch
router.post("/", async (req, res) => {
  const result = await createBranch(req.supabase, req.body);
  const status = result.success ? 201 : 400;
  res.status(status).json(result);
});

export default router;
