import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listOwners, getOwner, createOwner, updateOwner, deleteOwner } from "../controllers/owners.controller.js";

const router = Router();

router.get("/", asyncHandler(listOwners)); // ?limit&offset&q
router.get("/:id", asyncHandler(getOwner));
router.post("/", asyncHandler(createOwner));
router.patch("/:id", asyncHandler(updateOwner));
router.delete("/:id", asyncHandler(deleteOwner));

export default router;
