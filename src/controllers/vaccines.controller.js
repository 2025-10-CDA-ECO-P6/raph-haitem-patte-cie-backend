import * as service from "../services/vaccines.service.js";

function toInt(v, fallback) {
    const n = Number.parseInt(String(v ?? ""), 10);
    return Number.isFinite(n) ? n : fallback;
}

export async function listVaccines(req, res) {
    const limit = Math.min(toInt(req.query.limit, 20) || 20, 100);
    const offset = Math.max(toInt(req.query.offset, 0) || 0, 0);

    const visit_id = req.query.visit_id ? Number.parseInt(req.query.visit_id, 10) : null;
    const animal_id = req.query.animal_id ? Number.parseInt(req.query.animal_id, 10) : null;

    const q = (req.query.q ?? "").toString().trim() || null;
    const due_before = (req.query.due_before ?? "").toString().trim() || null;
    const due_after = (req.query.due_after ?? "").toString().trim() || null;

    const data = await service.list({ limit, offset, visit_id, animal_id, q, due_before, due_after });
    res.json(data);
}

export async function dueSoon(req, res) {
    const days = req.query.days ?? "30";
    const data = await service.dueSoon(days);
    res.json(data);
}

export async function getVaccine(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const vaccine = await service.get(id);
    res.json(vaccine);
}

export async function createVaccine(req, res) {
    const created = await service.create(req.body ?? {});
    res.status(201).json(created);
}

export async function updateVaccine(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const updated = await service.update(id, req.body ?? {});
    res.json(updated);
}

export async function deleteVaccine(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    await service.remove(id);
    res.status(204).send();
}
