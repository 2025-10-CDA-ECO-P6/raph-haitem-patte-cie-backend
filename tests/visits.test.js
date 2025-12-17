import request from "supertest";
import app from "../src/app.js";

describe("Visits CRUD + bonus animal visits", () => {
    let ownerId, animalId, vetId, visitId;

    it("setup: create owner", async () => {
        const email = `visit_owner_${Date.now()}@test.com`;
        const res = await request(app).post("/api/owners").send({ first_name: "Visit", last_name: "Owner", email });

        expect(res.statusCode).toBe(201);
        ownerId = res.body.id;
    });

    it("setup: create animal", async () => {
        const chip = `CHIP-VISIT-${Date.now()}`;
        const res = await request(app).post("/api/animals").send({
            name: "MiloVisit",
            species: "Chat",
            owner_id: ownerId,
            chip_number: chip,
            weight: 4.1,
        });

        expect(res.statusCode).toBe(201);
        animalId = res.body.id;
    });

    it("setup: create vet", async () => {
        const res = await request(app)
            .post("/api/vets")
            .send({
                first_name: "Vet",
                last_name: `Visit_${Date.now()}`,
                speciality: "Généraliste",
            });

        expect(res.statusCode).toBe(201);
        vetId = res.body.id;
    });

    it("POST /api/visits should create visit", async () => {
        const res = await request(app).post("/api/visits").send({
            visit_date: "2025-12-15",
            reason: "Controle annuel",
            diagnosis: "RAS",
            observations: "OK",
            visit_weight: 4.2,
            animal_id: animalId,
            vet_id: vetId,
        });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty("id");
        visitId = res.body.id;
    });

    it("GET /api/visits should list visits", async () => {
        const res = await request(app).get("/api/visits?limit=5&offset=0");
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("items");
        expect(Array.isArray(res.body.items)).toBe(true);
    });

    it("GET /api/visits/:id should return created visit", async () => {
        const res = await request(app).get(`/api/visits/${visitId}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.id).toBe(visitId);
    });

    it("PATCH /api/visits/:id should update visit", async () => {
        const res = await request(app).patch(`/api/visits/${visitId}`).send({ observations: "Mise à jour test" });

        expect(res.statusCode).toBe(200);
        expect(res.body.observations).toBe("Mise à jour test");
    });

    it("BONUS GET /api/animals/:id/visits should return visits for animal", async () => {
        const res = await request(app).get(`/api/animals/${animalId}/visits?limit=10&offset=0`);
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("items");
        expect(Array.isArray(res.body.items)).toBe(true);
    });

    it("cleanup: delete visit", async () => {
        const res = await request(app).delete(`/api/visits/${visitId}`);
        expect(res.statusCode).toBe(204);
    });

    it("cleanup: delete animal then owner", async () => {
        const resA = await request(app).delete(`/api/animals/${animalId}`);
        expect(resA.statusCode).toBe(204);

        const resO = await request(app).delete(`/api/owners/${ownerId}`);
        expect(resO.statusCode).toBe(204);
    });

    it("cleanup: delete vet", async () => {
        const res = await request(app).delete(`/api/vets/${vetId}`);
        expect(res.statusCode).toBe(204);
    });
});
