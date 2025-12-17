import request from "supertest";
import app from "../src/app.js";

describe("Animals CRUD", () => {
    let ownerId = null;
    let animalId = null;

    it("should create an owner for tests", async () => {
        const email = `animal_owner_${Date.now()}@test.com`;
        const res = await request(app).post("/api/owners").send({ first_name: "Owner", last_name: "Animal", email });

        expect(res.statusCode).toBe(201);
        ownerId = res.body.id;
    });

    it("POST /api/animals should create an animal", async () => {
        const chip = `CHIP-${Date.now()}`;

        const res = await request(app).post("/api/animals").send({
            name: "Pixel",
            species: "Chat",
            owner_id: ownerId,
            chip_number: chip,
            weight: 3.5,
        });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty("id");
        animalId = res.body.id;
    });

    it("GET /api/animals should list animals", async () => {
        const res = await request(app).get("/api/animals?limit=5&offset=0");
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body.items)).toBe(true);
    });

    it("DELETE /api/animals/:id should delete animal", async () => {
        const res = await request(app).delete(`/api/animals/${animalId}`);
        expect(res.statusCode).toBe(204);
    });

    it("DELETE /api/owners/:id should delete owner (after animal deleted)", async () => {
        const res = await request(app).delete(`/api/owners/${ownerId}`);
        expect(res.statusCode).toBe(204);
    });
});
