import "dotenv/config";
import express from "express";
import { pool } from "./db.js";

import ownersRoutes from "./routes/owners.routes.js";
import animalsRoutes from "./routes/animals.routes.js";
import vetsRoutes from "./routes/veterinarians.routes.js";
import visitsRoutes, { listAnimalVisits } from "./routes/visits.routes.js";
import vaccinesRoutes from "./routes/vaccines.routes.js";
import authRoutes from "./routes/auth.routes.js"; 

import { asyncHandler } from "./utils/asyncHandler.js";
import { notFound } from "./middlewares/notFound.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();
app.use(express.json());

app.get("/health", async (req, res, next) => {
    try {
        const r = await pool.query("SELECT 1 as ok");
        res.json({ status: "ok", db: r.rows[0].ok });
    } catch (err) {
        next(err);
    }
});

app.get("/", (req, res) => {
    res.json({
        name: "Patte & Cie API",
        status: "ok",
        endpoints: ["/health", "/api/auth", "/api/owners", "/api/animals", "/api/vets", "/api/visits", "/api/vaccines", "/api/animals/:id/visits"],  
    });
});

// Routes REST
app.use("/api/auth", authRoutes); 
app.use("/api/owners", ownersRoutes);
app.use("/api/animals", animalsRoutes);
app.use("/api/vets", vetsRoutes);
app.use("/api/visits", visitsRoutes);
app.use("/api/vaccines", vaccinesRoutes);

// BONUS: visites d'un animal
app.get("/api/animals/:id/visits", asyncHandler(listAnimalVisits));

// 404 + erreurs (toujours à la fin)
app.use(notFound);
app.use(errorHandler);

export default app;