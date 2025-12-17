import request from "supertest";
import app from "../src/app.js";

describe("Owners CRUD", () => {
    let createdId = null;

    it("GET /api/owners should return paginated list", async () => {
        const res = await request(app).get("/api/owners?limit=5&offset=0");
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("items");
        expect(res.body).toHaveProperty("total");
        expect(res.body).toHaveProperty("limit");
        expect(res.body).toHaveProperty("offset");
        expect(Array.isArray(res.body.items)).toBe(true);
    });

    it("POST /api/owners should create an owner", async () => {
        const email = `owner_${Date.now()}@test.com`;
        const res = await request(app).post("/api/owners").send({
            first_name: "Aya",
            last_name: "Test",
            email,
            phone: "0600000009",
            address: "Marseille",
        });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty("id");
        expect(res.body.email).toBe(email);
        createdId = res.body.id;
    });

    it("GET /api/owners/:id should return created owner", async () => {
        const res = await request(app).get(`/api/owners/${createdId}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.id).toBe(createdId);
    });

    it("PATCH /api/owners/:id should update owner", async () => {
        const res = await request(app).patch(`/api/owners/${createdId}`).send({ address: "Aix-en-Provence" });

        expect(res.statusCode).toBe(200);
        expect(res.body.address).toBe("Aix-en-Provence");
    });

    it("DELETE /api/owners/:id should delete owner", async () => {
        const res = await request(app).delete(`/api/owners/${createdId}`);
        expect(res.statusCode).toBe(204);
    });
});
