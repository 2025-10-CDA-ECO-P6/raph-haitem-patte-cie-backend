import request from "supertest";
import app from "../src/app.js";

describe("GET /health", () => {
    it("should return status ok and db ok=1", async () => {
        const res = await request(app).get("/health");
        expect(res.statusCode).toBe(200);
        expect(res.body.status).toBe("ok");
        expect(res.body.db).toBe(1);
    });
});
