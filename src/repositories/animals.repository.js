import { pool } from "../db.js";

function buildWhere({ owner_id, species, q }) {
    const where = [];
    const values = [];

    if (owner_id) {
        values.push(owner_id);
        where.push(`a.owner_id = $${values.length}`);
    }
    if (species) {
        values.push(`%${species}%`);
        where.push(`a.species ILIKE $${values.length}`);
    }
    if (q) {
        values.push(`%${q}%`);
        where.push(`(
      a.name ILIKE $${values.length}
      OR a.breed ILIKE $${values.length}
      OR a.chip_number ILIKE $${values.length}
    )`);
    }

    return { where, values };
}

export async function listAnimals({ limit, offset, owner_id, species, q }) {
    const { where, values } = buildWhere({ owner_id, species, q });

    values.push(limit);
    const limitIdx = values.length;
    values.push(offset);
    const offsetIdx = values.length;

    const sql = `
    SELECT
      a.id, a.name, a.species, a.breed, a.birth_date, a.sex, a.color, a.chip_number, a.weight, a.owner_id,
      o.email AS owner_email
    FROM animals a
    JOIN owners o ON o.id = a.owner_id
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY a.id ASC
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

    const r = await pool.query(sql, values);
    return r.rows;
}

export async function countAnimals({ owner_id, species, q }) {
    const { where, values } = buildWhere({ owner_id, species, q });

    const sql = `
    SELECT COUNT(*)::int AS total
    FROM animals a
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
  `;

    const r = await pool.query(sql, values);
    return r.rows[0].total;
}

export async function getAnimalById(id) {
    const r = await pool.query(
        `
    SELECT
      a.id, a.name, a.species, a.breed, a.birth_date, a.sex, a.color, a.chip_number, a.weight, a.owner_id,
      o.email AS owner_email
    FROM animals a
    JOIN owners o ON o.id = a.owner_id
    WHERE a.id = $1
    `,
        [id]
    );
    return r.rows[0] ?? null;
}

export async function getAnimalByChip(chip_number) {
    const r = await pool.query(`SELECT id, chip_number FROM animals WHERE chip_number = $1`, [chip_number]);
    return r.rows[0] ?? null;
}

export async function createAnimal(payload) {
    const r = await pool.query(
        `
    INSERT INTO animals (name, species, breed, birth_date, sex, color, chip_number, weight, owner_id)
    VALUES ($1,$2,$3,$4::date,$5,$6,$7,$8,$9)
    RETURNING id
    `,
        [
            payload.name,
            payload.species,
            payload.breed ?? null,
            payload.birth_date ?? null,
            payload.sex ?? null,
            payload.color ?? null,
            payload.chip_number ?? null,
            payload.weight ?? null,
            payload.owner_id,
        ]
    );
    return r.rows[0];
}

export async function updateAnimal(id, payload) {
    const r = await pool.query(
        `
    UPDATE animals
    SET name        = COALESCE($2, name),
        species     = COALESCE($3, species),
        breed       = COALESCE($4, breed),
        birth_date  = COALESCE($5::date, birth_date),
        sex         = COALESCE($6, sex),
        color       = COALESCE($7, color),
        chip_number = COALESCE($8, chip_number),
        weight      = COALESCE($9, weight),
        owner_id    = COALESCE($10, owner_id)
    WHERE id = $1
    RETURNING id
    `,
        [
            id,
            payload.name ?? null,
            payload.species ?? null,
            payload.breed ?? null,
            payload.birth_date ?? null,
            payload.sex ?? null,
            payload.color ?? null,
            payload.chip_number ?? null,
            payload.weight ?? null,
            payload.owner_id ?? null,
        ]
    );
    return r.rows[0] ?? null;
}

export async function deleteAnimal(id) {
    const r = await pool.query(`DELETE FROM animals WHERE id = $1`, [id]);
    return r.rowCount;
}
