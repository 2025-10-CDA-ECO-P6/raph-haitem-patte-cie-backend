import * as service from "../services/animals.service.js";

function toInt(v, fallback) {
    const n = Number.parseInt(String(v ?? ""), 10);
    return Number.isFinite(n) ? n : fallback;
}

export async function listAnimals(req, res) {
    const limit = Math.min(toInt(req.query.limit, 20) || 20, 100);
    const offset = Math.max(toInt(req.query.offset, 0) || 0, 0);

    const owner_id = req.query.owner_id ? Number.parseInt(req.query.owner_id, 10) : null;
    const species = (req.query.species ?? "").toString().trim() || null;
    const q = (req.query.q ?? "").toString().trim() || null;

    const data = await service.list({ limit, offset, owner_id, species, q });
    res.json(data);
}

export async function getAnimal(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const animal = await service.get(id);
    res.json(animal);
}

export async function createAnimal(req, res) {
    const created = await service.create(req.body ?? {});
    res.status(201).json(created);
}

export async function updateAnimal(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    const updated = await service.update(id, req.body ?? {});
    res.json(updated);
}

export async function deleteAnimal(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid id" });

    await service.remove(id);
    res.status(204).send();
}
