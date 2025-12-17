import * as repo from "../repositories/veterinarians.repository.js";

function httpError(status, message, details = null) {
    const err = new Error(message);
    err.status = status;
    err.details = details;
    return err;
}

export async function list({ limit, offset, q }) {
    const [items, total] = await Promise.all([repo.listVeterinarians({ limit, offset, q }), repo.countVeterinarians({ q })]);
    return { items, total, limit, offset };
}

export async function get(id) {
    const vet = await repo.getVeterinarianById(id);
    if (!vet) throw httpError(404, "Veterinarian not found");
    return vet;
}

export async function create(payload) {
    const { first_name, last_name, speciality = null } = payload ?? {};
    if (!first_name || !last_name) {
        throw httpError(400, "first_name and last_name are required");
    }
    return repo.createVeterinarian({ first_name, last_name, speciality });
}

export async function update(id, payload) {
    const exists = await repo.getVeterinarianById(id);
    if (!exists) throw httpError(404, "Veterinarian not found");

    const updated = await repo.updateVeterinarian(id, payload ?? {});
    return updated;
}

export async function remove(id) {
    const rc = await repo.deleteVeterinarian(id);
    if (rc === 0) throw httpError(404, "Veterinarian not found");
}
