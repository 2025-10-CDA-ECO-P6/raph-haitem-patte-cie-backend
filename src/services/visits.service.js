import * as repo from "../repositories/visits.repository.js";

function httpError(status, message, details = null) {
    const err = new Error(message);
    err.status = status;
    err.details = details;
    return err;
}

export async function list({ limit, offset, animal_id, vet_id, date_from, date_to, q }) {
    const [items, total] = await Promise.all([
        repo.listVisits({ limit, offset, animal_id, vet_id, date_from, date_to, q }),
        repo.countVisits({ animal_id, vet_id, date_from, date_to, q }),
    ]);
    return { items, total, limit, offset };
}

export async function get(id) {
    const visit = await repo.getVisitById(id);
    if (!visit) throw httpError(404, "Visit not found");
    return visit;
}

export async function create(payload) {
    const { visit_date, reason, animal_id, vet_id } = payload ?? {};
    if (!visit_date || !reason || !animal_id || !vet_id) {
        throw httpError(400, "visit_date, reason, animal_id, vet_id are required");
    }
    const created = await repo.createVisit(payload);
    return get(Number(created.id));
}

export async function update(id, payload) {
    const exists = await repo.getVisitById(id);
    if (!exists) throw httpError(404, "Visit not found");

    await repo.updateVisit(id, payload ?? {});
    return get(id);
}

export async function remove(id) {
    const rc = await repo.deleteVisit(id);
    if (rc === 0) throw httpError(404, "Visit not found");
}
