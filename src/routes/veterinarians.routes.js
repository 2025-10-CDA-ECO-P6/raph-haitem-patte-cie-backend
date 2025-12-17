import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listVeterinarians, getVeterinarian, createVeterinarian, updateVeterinarian, deleteVeterinarian } from "../controllers/veterinarians.controller.js";

const router = Router();

router.get("/", asyncHandler(listVeterinarians)); // ?limit&offset&q
router.get("/:id", asyncHandler(getVeterinarian));
router.post("/", asyncHandler(createVeterinarian));
router.patch("/:id", asyncHandler(updateVeterinarian));
router.delete("/:id", asyncHandler(deleteVeterinarian));

export default router;
