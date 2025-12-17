import { pool } from "../db.js";

export async function listVeterinarians({ limit, offset, q }) {
    const values = [];
    const where = [];

    if (q) {
        values.push(`%${q}%`);
        where.push(`(
      v.first_name ILIKE $${values.length}
      OR v.last_name ILIKE $${values.length}
      OR v.speciality ILIKE $${values.length}
    )`);
    }

    values.push(limit);
    const limitIdx = values.length;
    values.push(offset);
    const offsetIdx = values.length;

    const sql = `
    SELECT v.id, v.first_name, v.last_name, v.speciality
    FROM veterinarians v
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY v.last_name ASC, v.first_name ASC, v.id ASC
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

    const r = await pool.query(sql, values);
    return r.rows;
}

export async function countVeterinarians({ q }) {
    const values = [];
    const where = [];

    if (q) {
        values.push(`%${q}%`);
        where.push(`(
      v.first_name ILIKE $${values.length}
      OR v.last_name ILIKE $${values.length}
      OR v.speciality ILIKE $${values.length}
    )`);
    }

    const sql = `
    SELECT COUNT(*)::int AS total
    FROM veterinarians v
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
  `;

    const r = await pool.query(sql, values);
    return r.rows[0].total;
}

export async function getVeterinarianById(id) {
    const r = await pool.query(
        `
    SELECT id, first_name, last_name, speciality
    FROM veterinarians
    WHERE id = $1
    `,
        [id]
    );
    return r.rows[0] ?? null;
}

export async function createVeterinarian(payload) {
    const r = await pool.query(
        `
    INSERT INTO veterinarians (first_name, last_name, speciality)
    VALUES ($1, $2, $3)
    RETURNING id, first_name, last_name, speciality
    `,
        [payload.first_name, payload.last_name, payload.speciality ?? null]
    );
    return r.rows[0];
}

export async function updateVeterinarian(id, payload) {
    const r = await pool.query(
        `
    UPDATE veterinarians
    SET first_name = COALESCE($2, first_name),
        last_name  = COALESCE($3, last_name),
        speciality = COALESCE($4, speciality)
    WHERE id = $1
    RETURNING id, first_name, last_name, speciality
    `,
        [id, payload.first_name ?? null, payload.last_name ?? null, payload.speciality ?? null]
    );
    return r.rows[0] ?? null;
}

export async function deleteVeterinarian(id) {
    const r = await pool.query(`DELETE FROM veterinarians WHERE id = $1`, [id]);
    return r.rowCount;
}
