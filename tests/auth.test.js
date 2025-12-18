import request from "supertest";
import app from "../src/app.js";

describe("Auth endpoints", () => {
    let token;
    const testEmail = `test_${Date.now()}@example.com`;
    const testPassword = "SecurePass123!";

    it("POST /api/auth/register should create a new user", async () => {
        const res = await request(app).post("/api/auth/register").send({
            email: testEmail,
            password: testPassword,
            role: "owner",
            first_name: "Test",
            last_name: "User",
            phone: "0600000000",
        });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty("user");
        expect(res.body).toHaveProperty("token");
        expect(res.body.user.email).toBe(testEmail);
        expect(res.body.user.role).toBe("owner");

        token = res.body.token;
    });

    it("POST /api/auth/register should reject duplicate email", async () => {
        const res = await request(app).post("/api/auth/register").send({
            email: testEmail,
            password: testPassword,
            role: "owner",
            first_name: "Test",
            last_name: "User",
        });

        expect(res.statusCode).toBe(409);
        expect(res.body.error).toBe("Conflict");
    });

    it("POST /api/auth/login should authenticate user", async () => {
        const res = await request(app).post("/api/auth/login").send({
            email: testEmail,
            password: testPassword,
        });

        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("user");
        expect(res.body).toHaveProperty("token");
        expect(res.body.user.email).toBe(testEmail);
    });

    it("POST /api/auth/login should reject wrong password", async () => {
        const res = await request(app).post("/api/auth/login").send({
            email: testEmail,
            password: "wrongpassword",
        });

        expect(res.statusCode).toBe(401);
    });

    it("GET /api/auth/me should return user info when authenticated", async () => {
        const res = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.email).toBe(testEmail);
    });

    it("GET /api/auth/me should reject without token", async () => {
        const res = await request(app).get("/api/auth/me");

        expect(res.statusCode).toBe(401);
    });
});
