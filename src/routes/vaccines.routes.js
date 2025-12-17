import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listVaccines, dueSoon, getVaccine, createVaccine, updateVaccine, deleteVaccine } from "../controllers/vaccines.controller.js";

const router = Router();

router.get("/", asyncHandler(listVaccines)); // ?limit&offset&visit_id&animal_id&q&due_before&due_after
router.get("/due", asyncHandler(dueSoon)); // /api/vaccines/due?days=30
router.get("/:id", asyncHandler(getVaccine));
router.post("/", asyncHandler(createVaccine));
router.patch("/:id", asyncHandler(updateVaccine));
router.delete("/:id", asyncHandler(deleteVaccine));

export default router;
