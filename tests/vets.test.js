import request from "supertest";
import app from "../src/app.js";

describe("Vets CRUD", () => {
    let vetId = null;

    it("GET /api/vets should return paginated list", async () => {
        const res = await request(app).get("/api/vets?limit=5&offset=0");
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("items");
        expect(res.body).toHaveProperty("total");
        expect(Array.isArray(res.body.items)).toBe(true);
    });

    it("POST /api/vets should create a vet", async () => {
        const res = await request(app)
            .post("/api/vets")
            .send({
                first_name: "Nadia",
                last_name: `Veto_${Date.now()}`,
                speciality: "Dermatologie",
            });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty("id");
        vetId = res.body.id;
    });

    it("GET /api/vets/:id should return created vet", async () => {
        const res = await request(app).get(`/api/vets/${vetId}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.id).toBe(vetId);
    });

    it("PATCH /api/vets/:id should update vet", async () => {
        const res = await request(app).patch(`/api/vets/${vetId}`).send({ speciality: "Urgences" });

        expect(res.statusCode).toBe(200);
        expect(res.body.speciality).toBe("Urgences");
    });

    it("DELETE /api/vets/:id should delete vet", async () => {
        const res = await request(app).delete(`/api/vets/${vetId}`);
        expect(res.statusCode).toBe(204);
    });
});
