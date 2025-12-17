import * as service from "../services/veterinarians.service.js";

function toInt(v, fallback) {
    const n = Number.parseInt(String(v ?? ""), 10);
    return Number.isFinite(n) ? n : fallback;
}

export async function listVeterinarians(req, res) {
    const limit = Math.min(toInt(req.query.limit, 20) || 20, 100);
    const offset = Math.max(toInt(req.query.offset, 0) || 0, 0);
    const q = (req.query.q ?? "").toString().trim() || null;

    const data = await service.list({ limit, offset, q });
    res.json(data);
}

export async function getVeterinarian(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const vet = await service.get(id);
    res.json(vet);
}

export async function createVeterinarian(req, res) {
    const created = await service.create(req.body ?? {});
    res.status(201).json(created);
}

export async function updateVeterinarian(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const updated = await service.update(id, req.body ?? {});
    res.json(updated);
}

export async function deleteVeterinarian(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    await service.remove(id);
    res.status(204).send();
}
