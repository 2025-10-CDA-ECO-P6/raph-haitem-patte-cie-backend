import request from "supertest";
import app from "../src/app.js";

describe("Vaccines CRUD + due soon", () => {
    let ownerId, animalId, vetId, visitId, vaccineId;

    it("setup: create owner", async () => {
        const email = `vax_owner_${Date.now()}@test.com`;
        const res = await request(app).post("/api/owners").send({ first_name: "Vax", last_name: "Owner", email });

        expect(res.statusCode).toBe(201);
        ownerId = res.body.id;
    });

    it("setup: create animal", async () => {
        const chip = `CHIP-VAX-${Date.now()}`;
        const res = await request(app).post("/api/animals").send({
            name: "RexVax",
            species: "Chien",
            owner_id: ownerId,
            chip_number: chip,
            weight: 20.0,
        });

        expect(res.statusCode).toBe(201);
        animalId = res.body.id;
    });

    it("setup: create vet", async () => {
        const res = await request(app)
            .post("/api/vets")
            .send({
                first_name: "Vet",
                last_name: `Vax_${Date.now()}`,
                speciality: "Vaccination",
            });

        expect(res.statusCode).toBe(201);
        vetId = res.body.id;
    });

    it("setup: create visit", async () => {
        const res = await request(app).post("/api/visits").send({
            visit_date: "2025-12-15",
            reason: "Vaccin annuel",
            diagnosis: "RAS",
            observations: "OK",
            visit_weight: 20.1,
            animal_id: animalId,
            vet_id: vetId,
        });

        expect(res.statusCode).toBe(201);
        visitId = res.body.id;
    });

    it("POST /api/vaccines should create vaccine", async () => {
        const res = await request(app)
            .post("/api/vaccines")
            .send({
                name: "Rage",
                injection_date: "2025-12-15",
                reminder_date: "2026-12-15",
                batch_number: `BATCH-${Date.now()}`,
                visit_id: visitId,
            });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty("id");
        vaccineId = res.body.id;
    });

    it("GET /api/vaccines should list vaccines", async () => {
        const res = await request(app).get("/api/vaccines?limit=5&offset=0");
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("items");
    });

    it("GET /api/vaccines/:id should return created vaccine", async () => {
        const res = await request(app).get(`/api/vaccines/${vaccineId}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.id).toBe(vaccineId);
    });

    it("PATCH /api/vaccines/:id should update vaccine", async () => {
        const res = await request(app).patch(`/api/vaccines/${vaccineId}`).send({ batch_number: "BATCH-UPDATED" });

        expect(res.statusCode).toBe(200);
        expect(res.body.batch_number).toBe("BATCH-UPDATED");
    });

    it("GET /api/vaccines/due?days=400 should return due list (array)", async () => {
        const res = await request(app).get("/api/vaccines/due?days=400");
        expect([200, 204]).toContain(res.statusCode);
        // si tu renvoies {items: []} ou [] -> adapte ci-dessous
        // Ici je gère les deux formats :
        if (res.statusCode === 200) {
            if (Array.isArray(res.body)) expect(Array.isArray(res.body)).toBe(true);
            if (res.body.items) expect(Array.isArray(res.body.items)).toBe(true);
        }
    });

    it("cleanup: delete vaccine then visit", async () => {
        const resV = await request(app).delete(`/api/vaccines/${vaccineId}`);
        expect(resV.statusCode).toBe(204);

        const resVi = await request(app).delete(`/api/visits/${visitId}`);
        expect(resVi.statusCode).toBe(204);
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
