import * as repo from "../repositories/animals.repository.js";
import { getOwnerById } from "../repositories/owners.repository.js";

function httpError(status, message, details = null) {
    const err = new Error(message);
    err.status = status;
    err.details = details;
    return err;
}

export async function list({ limit, offset, owner_id, species, q }) {
    const [items, total] = await Promise.all([repo.listAnimals({ limit, offset, owner_id, species, q }), repo.countAnimals({ owner_id, species, q })]);
    return { items, total, limit, offset };
}

export async function get(id) {
    const animal = await repo.getAnimalById(id);
    if (!animal) throw httpError(404, "Animal not found");
    return animal;
}

export async function create(payload) {
    const { name, species, owner_id } = payload ?? {};
    if (!name || !species || !owner_id) {
        throw httpError(400, "name, species, owner_id are required");
    }

    const owner = await getOwnerById(owner_id);
    if (!owner) throw httpError(400, "owner_id does not exist");

    if (payload?.chip_number) {
        const existing = await repo.getAnimalByChip(payload.chip_number);
        if (existing) throw httpError(409, "chip_number already exists");
    }

    const created = await repo.createAnimal(payload);
    return get(Number(created.id));
}

export async function update(id, payload) {
    const exists = await repo.getAnimalById(id);
    if (!exists) throw httpError(404, "Animal not found");

    if (payload?.owner_id) {
        const owner = await getOwnerById(payload.owner_id);
        if (!owner) throw httpError(400, "owner_id does not exist");
    }

    if (payload?.chip_number) {
        const other = await repo.getAnimalByChip(payload.chip_number);
        if (other && Number(other.id) !== Number(id)) {
            throw httpError(409, "chip_number already exists");
        }
    }

    const updated = await repo.updateAnimal(id, payload ?? {});
    return get(id);
}

export async function remove(id) {
    const rc = await repo.deleteAnimal(id);
    if (rc === 0) throw httpError(404, "Animal not found");
}
