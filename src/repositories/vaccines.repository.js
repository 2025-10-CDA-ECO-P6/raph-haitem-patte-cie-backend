import { pool } from "../db.js";

function buildWhere({ visit_id, animal_id, q, due_before, due_after }) {
    const where = [];
    const values = [];

    if (visit_id) {
        values.push(visit_id);
        where.push(`vx.visit_id = $${values.length}`);
    }
    if (animal_id) {
        values.push(animal_id);
        where.push(`vi.animal_id = $${values.length}`);
    }
    if (q) {
        values.push(`%${q}%`);
        where.push(`vx.name ILIKE $${values.length}`);
    }
    if (due_after) {
        values.push(due_after);
        where.push(`vx.reminder_date >= $${values.length}::date`);
    }
    if (due_before) {
        values.push(due_before);
        where.push(`vx.reminder_date <= $${values.length}::date`);
    }

    return { where, values };
}

export async function listVaccines({ limit, offset, visit_id, animal_id, q, due_before, due_after }) {
    const { where, values } = buildWhere({ visit_id, animal_id, q, due_before, due_after });

    values.push(limit);
    const limitIdx = values.length;
    values.push(offset);
    const offsetIdx = values.length;

    const sql = `
    SELECT
      vx.id, vx.name, vx.injection_date, vx.reminder_date, vx.batch_number, vx.visit_id,
      vi.animal_id,
      a.name AS animal_name,
      o.email AS owner_email
    FROM vaccines vx
    JOIN visits vi ON vi.id = vx.visit_id
    JOIN animals a ON a.id = vi.animal_id
    JOIN owners o ON o.id = a.owner_id
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY vx.reminder_date NULLS LAST, vx.id DESC
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

    const r = await pool.query(sql, values);
    return r.rows;
}

export async function countVaccines({ visit_id, animal_id, q, due_before, due_after }) {
    const { where, values } = buildWhere({ visit_id, animal_id, q, due_before, due_after });

    const sql = `
    SELECT COUNT(*)::int AS total
    FROM vaccines vx
    JOIN visits vi ON vi.id = vx.visit_id
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
  `;

    const r = await pool.query(sql, values);
    return r.rows[0].total;
}

export async function getVaccineById(id) {
    const r = await pool.query(
        `
    SELECT
      vx.id, vx.name, vx.injection_date, vx.reminder_date, vx.batch_number, vx.visit_id,
      vi.animal_id,
      a.name AS animal_name,
      o.email AS owner_email
    FROM vaccines vx
    JOIN visits vi ON vi.id = vx.visit_id
    JOIN animals a ON a.id = vi.animal_id
    JOIN owners o ON o.id = a.owner_id
    WHERE vx.id = $1
    `,
        [id]
    );
    return r.rows[0] ?? null;
}

export async function createVaccine(payload) {
    const r = await pool.query(
        `
    INSERT INTO vaccines (name, injection_date, reminder_date, batch_number, visit_id)
    VALUES ($1, $2::date, $3::date, $4, $5)
    RETURNING id
    `,
        [payload.name, payload.injection_date, payload.reminder_date ?? null, payload.batch_number ?? null, payload.visit_id]
    );
    return r.rows[0];
}

export async function updateVaccine(id, payload) {
    const r = await pool.query(
        `
    UPDATE vaccines
    SET name           = COALESCE($2, name),
        injection_date = COALESCE($3::date, injection_date),
        reminder_date  = COALESCE($4::date, reminder_date),
        batch_number   = COALESCE($5, batch_number),
        visit_id       = COALESCE($6, visit_id)
    WHERE id = $1
    RETURNING id
    `,
        [id, payload.name ?? null, payload.injection_date ?? null, payload.reminder_date ?? null, payload.batch_number ?? null, payload.visit_id ?? null]
    );
    return r.rows[0] ?? null;
}

export async function deleteVaccine(id) {
    const r = await pool.query(`DELETE FROM vaccines WHERE id = $1`, [id]);
    return r.rowCount;
}

/**
 * BONUS: vaccins dont reminder_date <= CURRENT_DATE + days
 */
export async function listVaccinesDueSoon(days = 30) {
    const r = await pool.query(
        `
    SELECT
      vx.id,
      vx.name AS vaccine_name,
      vx.reminder_date,
      a.id AS animal_id,
      a.name AS animal_name,
      o.email AS owner_email
    FROM vaccines vx
    JOIN visits vi ON vi.id = vx.visit_id
    JOIN animals a ON a.id = vi.animal_id
    JOIN owners o ON o.id = a.owner_id
    WHERE vx.reminder_date IS NOT NULL
      AND vx.reminder_date <= (CURRENT_DATE + $1::int)
    ORDER BY vx.reminder_date ASC, vx.id ASC
    `,
        [days]
    );
    return r.rows;
}
