import * as service from "../services/owners.service.js";

function toInt(v, fallback) {
    const n = Number.parseInt(String(v ?? ""), 10);
    return Number.isFinite(n) ? n : fallback;
}

export async function listOwners(req, res) {
    const limit = Math.min(toInt(req.query.limit, 20) || 20, 100);
    const offset = Math.max(toInt(req.query.offset, 0) || 0, 0);
    const q = (req.query.q ?? "").toString().trim() || null;

    const data = await service.list({ limit, offset, q });
    res.json(data);
}

export async function getOwner(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const owner = await service.get(id);
    res.json(owner);
}

export async function createOwner(req, res) {
    const created = await service.create(req.body ?? {});
    res.status(201).json(created);
}

export async function updateOwner(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const updated = await service.update(id, req.body ?? {});
    res.json(updated);
}

export async function deleteOwner(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    await service.remove(id);
    res.status(204).send();
}
