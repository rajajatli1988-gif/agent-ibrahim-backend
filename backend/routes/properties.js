import { Router } from "express";
import { insertProperty, getAllProperties, getPropertiesByBranch } from "../properties.js";

const router = Router();

// GET /api/properties         → all properties
// GET /api/properties?branch_id=1 → properties for a specific branch
router.get("/", async (req, res) => {
  const branchId = req.query.branch_id;

  const result = branchId
    ? await getPropertiesByBranch(req.supabase, Number(branchId))
    : await getAllProperties(req.supabase);

  const status = result.success ? 200 : 400;
  res.status(status).json(result);
});

// POST /api/properties → create a new property
router.post("/", async (req, res) => {
  const result = await insertProperty(req.supabase, req.body);
  const status = result.success ? 201 : 400;
  res.status(status).json(result);
});

export default router;
