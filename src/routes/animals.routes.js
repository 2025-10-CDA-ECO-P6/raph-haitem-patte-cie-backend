import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listAnimals, getAnimal, createAnimal, updateAnimal, deleteAnimal } from "../controllers/animals.controller.js";

const router = Router();

router.get("/", asyncHandler(listAnimals)); // ?limit&offset&owner_id&species&q
router.get("/:id", asyncHandler(getAnimal));
router.post("/", asyncHandler(createAnimal));
router.patch("/:id", asyncHandler(updateAnimal));
router.delete("/:id", asyncHandler(deleteAnimal));

export default router;
