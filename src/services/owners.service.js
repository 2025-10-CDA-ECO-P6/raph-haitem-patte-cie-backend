import * as repo from "../repositories/owners.repository.js";

function httpError(status, message, details = null) {
    const err = new Error(message);
    err.status = status;
    err.details = details;
    return err;
}

export async function list({ limit, offset, q }) {
    const [items, total] = await Promise.all([repo.listOwners({ limit, offset, q }), repo.countOwners({ q })]);
    return { items, total, limit, offset };
}

export async function get(id) {
    const owner = await repo.getOwnerById(id);
    if (!owner) throw httpError(404, "Owner not found");
    return owner;
}

export async function create(payload) {
    const { first_name, last_name, email } = payload ?? {};
    if (!first_name || !last_name || !email) {
        throw httpError(400, "first_name, last_name, email are required");
    }

    const existing = await repo.getOwnerByEmail(email);
    if (existing) throw httpError(409, "Email already exists");

    return repo.createOwner(payload);
}

export async function update(id, payload) {
    const exists = await repo.getOwnerById(id);
    if (!exists) throw httpError(404, "Owner not found");

    if (payload?.email) {
        const other = await repo.getOwnerByEmail(payload.email);
        if (other && Number(other.id) !== Number(id)) {
            throw httpError(409, "Email already exists");
        }
    }

    const updated = await repo.updateOwner(id, payload ?? {});
    return updated;
}

export async function remove(id) {
    const rc = await repo.deleteOwner(id);
    if (rc === 0) throw httpError(404, "Owner not found");
}
