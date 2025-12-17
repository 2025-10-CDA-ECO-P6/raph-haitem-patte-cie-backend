import { pool } from "../db.js";

function buildWhere({ animal_id, vet_id, date_from, date_to, q }) {
    const where = [];
    const values = [];

    if (animal_id) {
        values.push(animal_id);
        where.push(`vi.animal_id = $${values.length}`);
    }
    if (vet_id) {
        values.push(vet_id);
        where.push(`vi.vet_id = $${values.length}`);
    }
    if (date_from) {
        values.push(date_from);
        where.push(`vi.visit_date >= $${values.length}::date`);
    }
    if (date_to) {
        values.push(date_to);
        where.push(`vi.visit_date <= $${values.length}::date`);
    }
    if (q) {
        values.push(`%${q}%`);
        where.push(`(vi.reason ILIKE $${values.length} OR vi.diagnosis ILIKE $${values.length} OR vi.observations ILIKE $${values.length})`);
    }

    return { where, values };
}

export async function listVisits({ limit, offset, animal_id, vet_id, date_from, date_to, q }) {
    const { where, values } = buildWhere({ animal_id, vet_id, date_from, date_to, q });

    values.push(limit);
    const limitIdx = values.length;
    values.push(offset);
    const offsetIdx = values.length;

    const sql = `
    SELECT
      vi.id, vi.visit_date, vi.reason, vi.diagnosis, vi.observations, vi.visit_weight,
      vi.animal_id, a.name AS animal_name, a.chip_number,
      vi.vet_id, v.first_name AS vet_first_name, v.last_name AS vet_last_name, v.speciality
    FROM visits vi
    JOIN animals a ON a.id = vi.animal_id
    JOIN veterinarians v ON v.id = vi.vet_id
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY vi.visit_date DESC, vi.id DESC
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

    const r = await pool.query(sql, values);
    return r.rows;
}

export async function countVisits({ animal_id, vet_id, date_from, date_to, q }) {
    const { where, values } = buildWhere({ animal_id, vet_id, date_from, date_to, q });

    const sql = `
    SELECT COUNT(*)::int AS total
    FROM visits vi
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
  `;

    const r = await pool.query(sql, values);
    return r.rows[0].total;
}

export async function getVisitById(id) {
    const r = await pool.query(
        `
    SELECT
      vi.id, vi.visit_date, vi.reason, vi.diagnosis, vi.observations, vi.visit_weight,
      vi.animal_id, a.name AS animal_name, a.chip_number,
      vi.vet_id, v.first_name AS vet_first_name, v.last_name AS vet_last_name, v.speciality
    FROM visits vi
    JOIN animals a ON a.id = vi.animal_id
    JOIN veterinarians v ON v.id = vi.vet_id
    WHERE vi.id = $1
    `,
        [id]
    );
    return r.rows[0] ?? null;
}

export async function createVisit(payload) {
    const r = await pool.query(
        `
    INSERT INTO visits (visit_date, reason, diagnosis, observations, visit_weight, animal_id, vet_id)
    VALUES ($1::date, $2, $3, $4, $5, $6, $7)
    RETURNING id
    `,
        [
            payload.visit_date,
            payload.reason,
            payload.diagnosis ?? null,
            payload.observations ?? null,
            payload.visit_weight ?? null,
            payload.animal_id,
            payload.vet_id,
        ]
    );
    return r.rows[0];
}

export async function updateVisit(id, payload) {
    const r = await pool.query(
        `
    UPDATE visits
    SET visit_date   = COALESCE($2::date, visit_date),
        reason       = COALESCE($3, reason),
        diagnosis    = COALESCE($4, diagnosis),
        observations = COALESCE($5, observations),
        visit_weight = COALESCE($6, visit_weight),
        animal_id    = COALESCE($7, animal_id),
        vet_id       = COALESCE($8, vet_id)
    WHERE id = $1
    RETURNING id
    `,
        [
            id,
            payload.visit_date ?? null,
            payload.reason ?? null,
            payload.diagnosis ?? null,
            payload.observations ?? null,
            payload.visit_weight ?? null,
            payload.animal_id ?? null,
            payload.vet_id ?? null,
        ]
    );
    return r.rows[0] ?? null;
}

export async function deleteVisit(id) {
    const r = await pool.query(`DELETE FROM visits WHERE id = $1`, [id]);
    return r.rowCount;
}
