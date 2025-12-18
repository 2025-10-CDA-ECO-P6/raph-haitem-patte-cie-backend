import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { generateToken } from "../utils/jwt.js";

export async function register(req, res) {
    try {
        const { email, password, role, first_name, last_name, phone, address, speciality } = req.body;

        if (!email || !password || !role) {
            return res.status(400).json({
                error: "Bad Request",
                message: "Email, password et role sont requis",
            });
        }

        const validRoles = ["owner", "vet", "admin"];
        if (!validRoles.includes(role)) {
            return res.status(400).json({
                error: "Bad Request",
                message: `Le role doit être: ${validRoles.join(", ")}`,
            });
        }

        const existingUser = await pool.query("SELECT id FROM users WHERE email = $1", [email]);

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                error: "Conflict",
                message: "Cet email est déjà utilisé",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            const userResult = await client.query(
                "INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role, created_at",
                [email, hashedPassword, role]
            );

            const user = userResult.rows[0];

            if (role === "owner" && first_name && last_name) {
                const ownerResult = await client.query(
                    "INSERT INTO owners (first_name, last_name, email, phone, address, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
                    [first_name, last_name, email, phone || null, address || null, user.id]
                );

                user.owner_id = ownerResult.rows[0].id;
            }

            if (role === "vet" && first_name && last_name) {
                const vetResult = await client.query(
                    "INSERT INTO veterinarians (first_name, last_name, speciality, user_id) VALUES ($1, $2, $3, $4) RETURNING id",
                    [first_name, last_name, speciality || null, user.id]
                );

                user.vet_id = vetResult.rows[0].id;
            }

            await client.query("COMMIT");

            const token = generateToken({
                userId: user.id.toString(),
                email: user.email,
                role: user.role,
            });

            res.status(201).json({
                user: {
                    id: user.id.toString(),
                    email: user.email,
                    role: user.role,
                    created_at: user.created_at,
                    owner_id: user.owner_id?.toString(),
                    vet_id: user.vet_id?.toString(),
                },
                token,
            });
        } catch (err) {
            await client.query("ROLLBACK");
            throw err;
        } finally {
            client.release();
        }
    } catch (err) {
        console.error("Register error:", err);
        res.status(500).json({
            error: "Internal Server Error",
            message: "Erreur lors de l'inscription",
        });
    }
}

export async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Bad Request",
                message: "Email et password sont requis",
            });
        }

        const result = await pool.query("SELECT id, email, password, role, created_at FROM users WHERE email = $1", [
            email,
        ]);

        if (result.rows.length === 0) {
            return res.status(401).json({
                error: "Unauthorized",
                message: "Email ou mot de passe incorrect",
            });
        }

        const user = result.rows[0];

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                error: "Unauthorized",
                message: "Email ou mot de passe incorrect",
            });
        }

        const token = generateToken({
            userId: user.id.toString(),
            email: user.email,
            role: user.role,
        });

        res.json({
            user: {
                id: user.id.toString(),
                email: user.email,
                role: user.role,
                created_at: user.created_at,
            },
            token,
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({
            error: "Internal Server Error",
            message: "Erreur lors de la connexion",
        });
    }
}

export async function me(req, res) {
    try {
        const userId = req.user.userId;

        const result = await pool.query("SELECT id, email, role, created_at FROM users WHERE id = $1", [userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Not Found",
                message: "Utilisateur non trouvé",
            });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Me error:", err);
        res.status(500).json({
            error: "Internal Server Error",
            message: "Erreur lors de la récupération du profil",
        });
    }
}
