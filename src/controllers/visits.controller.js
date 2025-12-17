import * as service from "../services/visits.service.js";

function toInt(v, fallback) {
    const n = Number.parseInt(String(v ?? ""), 10);
    return Number.isFinite(n) ? n : fallback;
}

export async function listVisits(req, res) {
    const limit = Math.min(toInt(req.query.limit, 20) || 20, 100);
    const offset = Math.max(toInt(req.query.offset, 0) || 0, 0);

    const animal_id = req.query.animal_id ? Number.parseInt(req.query.animal_id, 10) : null;
    const vet_id = req.query.vet_id ? Number.parseInt(req.query.vet_id, 10) : null;
    const date_from = (req.query.date_from ?? "").toString().trim() || null;
    const date_to = (req.query.date_to ?? "").toString().trim() || null;
    const q = (req.query.q ?? "").toString().trim() || null;

    const data = await service.list({ limit, offset, animal_id, vet_id, date_from, date_to, q });
    res.json(data);
}

export async function getVisit(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const visit = await service.get(id);
    res.json(visit);
}

export async function createVisit(req, res) {
    const created = await service.create(req.body ?? {});
    res.status(201).json(created);
}

export async function updateVisit(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const updated = await service.update(id, req.body ?? {});
    res.json(updated);
}

export async function deleteVisit(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    await service.remove(id);
    res.status(204).send();
}

/**
 * BONUS: /api/animals/:id/visits
 */
export async function listAnimalVisits(req, res) {
    const animalId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(animalId)) return res.status(400).json({ error: "Invalid id" });

    const limit = Math.min(Number.parseInt(req.query.limit ?? "20", 10) || 20, 100);
    const offset = Number.parseInt(req.query.offset ?? "0", 10) || 0;

    const data = await service.list({
        limit,
        offset,
        animal_id: animalId,
        vet_id: null,
        date_from: null,
        date_to: null,
        q: null,
    });

    res.json(data);
}
