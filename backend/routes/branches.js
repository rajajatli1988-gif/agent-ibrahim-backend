import { Router } from "express";
import { createBranch, getAllBranches } from "../branches.js";
import { AppError } from "../utils/AppError.js";

const router = Router();

// GET /api/branches → all branches
router.get("/", async (req, res, next) => {
  try {
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 20;

    if (!Number.isInteger(page) || page <= 0) {
      throw new AppError(400, "VALIDATION_ERROR", "page query parameter must be a positive integer");
    }
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new AppError(400, "VALIDATION_ERROR", "limit query parameter must be a positive integer");
    }

    const result = await getAllBranches(req.supabase, { page, limit });
    const status = result.success ? 200 : 400;
    res.status(status).json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/branches → create a new branch
router.post("/", async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw new AppError(400, "VALIDATION_ERROR", "Request body must be a JSON object");
    }

    const result = await createBranch(req.supabase, req.body);
    const status = result.success ? 201 : 400;
    res.status(status).json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
