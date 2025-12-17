import { pool } from "../db.js";

export async function listOwners({ limit, offset, q }) {
    const values = [];
    const where = [];

    if (q) {
        values.push(`%${q}%`);
        where.push(`(
      o.first_name ILIKE $${values.length}
      OR o.last_name ILIKE $${values.length}
      OR o.email ILIKE $${values.length}
      OR o.phone ILIKE $${values.length}
    )`);
    }

    values.push(limit);
    const limitIdx = values.length;
    values.push(offset);
    const offsetIdx = values.length;

    const sql = `
    SELECT o.id, o.first_name, o.last_name, o.phone, o.email, o.address
    FROM owners o
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY o.last_name ASC, o.first_name ASC, o.id ASC
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

    const r = await pool.query(sql, values);
    return r.rows;
}

export async function countOwners({ q }) {
    const values = [];
    const where = [];

    if (q) {
        values.push(`%${q}%`);
        where.push(`(
      o.first_name ILIKE $${values.length}
      OR o.last_name ILIKE $${values.length}
      OR o.email ILIKE $${values.length}
      OR o.phone ILIKE $${values.length}
    )`);
    }

    const sql = `
    SELECT COUNT(*)::int AS total
    FROM owners o
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
  `;

    const r = await pool.query(sql, values);
    return r.rows[0].total;
}

export async function getOwnerById(id) {
    const r = await pool.query(
        `
    SELECT id, first_name, last_name, phone, email, address
    FROM owners
    WHERE id = $1
    `,
        [id]
    );
    return r.rows[0] ?? null;
}

export async function getOwnerByEmail(email) {
    const r = await pool.query(`SELECT id, email FROM owners WHERE email = $1`, [email]);
    return r.rows[0] ?? null;
}

export async function createOwner(payload) {
    const r = await pool.query(
        `
    INSERT INTO owners (first_name, last_name, phone, email, address)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, first_name, last_name, phone, email, address
    `,
        [payload.first_name, payload.last_name, payload.phone ?? null, payload.email, payload.address ?? null]
    );
    return r.rows[0];
}

export async function updateOwner(id, payload) {
    const r = await pool.query(
        `
    UPDATE owners
    SET first_name = COALESCE($2, first_name),
        last_name  = COALESCE($3, last_name),
        phone      = COALESCE($4, phone),
        email      = COALESCE($5, email),
        address    = COALESCE($6, address)
    WHERE id = $1
    RETURNING id, first_name, last_name, phone, email, address
    `,
        [id, payload.first_name ?? null, payload.last_name ?? null, payload.phone ?? null, payload.email ?? null, payload.address ?? null]
    );
    return r.rows[0] ?? null;
}

export async function deleteOwner(id) {
    const r = await pool.query(`DELETE FROM owners WHERE id = $1`, [id]);
    return r.rowCount;
}
