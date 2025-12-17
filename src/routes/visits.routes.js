import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listVisits, getVisit, createVisit, updateVisit, deleteVisit, listAnimalVisits } from "../controllers/visits.controller.js";

const router = Router();

router.get("/", asyncHandler(listVisits)); // ?limit&offset&animal_id&vet_id&date_from&date_to&q
router.get("/:id", asyncHandler(getVisit));
router.post("/", asyncHandler(createVisit));
router.patch("/:id", asyncHandler(updateVisit));
router.delete("/:id", asyncHandler(deleteVisit));

export default router;

// BONUS route (dans app.js) : app.get("/api/animals/:id/visits", asyncHandler(listAnimalVisits))
export { listAnimalVisits };
