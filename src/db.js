// src/db.js
import pg from "pg";
const { Pool } = pg;

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing in .env");
}

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    // Neon => TLS requis. Cette option évite les soucis de CA sur Node/Windows.
    ssl: { rejectUnauthorized: false },

    // Evite les timeouts trop agressifs quand Neon réveille le compute
    connectionTimeoutMillis: 20000,
    idleTimeoutMillis: 30000,
    max: 10,
});

// (optionnel) logs utiles
pool.on("error", (err) => {
    console.error("[PG POOL ERROR]", err);
});
