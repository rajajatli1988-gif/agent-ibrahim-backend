import { Router } from "express";
import { insertProperty, getAllProperties, getPropertiesByBranch } from "../properties.js";
import { AppError } from "../utils/AppError.js";

const router = Router();

// GET /api/properties         → all properties
// GET /api/properties?branch_id=1 → properties for a specific branch
router.get("/", async (req, res, next) => {
  try {
    const branchId = req.query.branch_id;

    if (branchId !== undefined) {
      const parsed = Number(branchId);
      if (!Number.isInteger(parsed) || parsed <= 0) {
        throw new AppError(400, "VALIDATION_ERROR", "branch_id query parameter must be a positive integer");
      }
    }

    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 20;

    if (!Number.isInteger(page) || page <= 0) {
      throw new AppError(400, "VALIDATION_ERROR", "page query parameter must be a positive integer");
    }
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new AppError(400, "VALIDATION_ERROR", "limit query parameter must be a positive integer");
    }

    const result = branchId
      ? await getPropertiesByBranch(req.supabase, Number(branchId))
      : await getAllProperties(req.supabase, { page, limit });

    const status = result.success ? 200 : 400;
    res.status(status).json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/properties → create a new property
router.post("/", async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw new AppError(400, "VALIDATION_ERROR", "Request body must be a JSON object");
    }

    const result = await insertProperty(req.supabase, req.body);
    const status = result.success ? 201 : 400;
    res.status(status).json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
