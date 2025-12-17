import * as repo from "../repositories/vaccines.repository.js";

function httpError(status, message, details = null) {
    const err = new Error(message);
    err.status = status;
    err.details = details;
    return err;
}

export async function list({ limit, offset, visit_id, animal_id, q, due_before, due_after }) {
    const [items, total] = await Promise.all([
        repo.listVaccines({ limit, offset, visit_id, animal_id, q, due_before, due_after }),
        repo.countVaccines({ visit_id, animal_id, q, due_before, due_after }),
    ]);
    return { items, total, limit, offset };
}

export async function get(id) {
    const vaccine = await repo.getVaccineById(id);
    if (!vaccine) throw httpError(404, "Vaccine not found");
    return vaccine;
}

export async function create(payload) {
    const { name, injection_date, visit_id } = payload ?? {};
    if (!name || !injection_date || !visit_id) {
        throw httpError(400, "name, injection_date, visit_id are required");
    }
    const created = await repo.createVaccine(payload);
    return get(Number(created.id));
}

export async function update(id, payload) {
    const exists = await repo.getVaccineById(id);
    if (!exists) throw httpError(404, "Vaccine not found");

    await repo.updateVaccine(id, payload ?? {});
    return get(id);
}

export async function remove(id) {
    const rc = await repo.deleteVaccine(id);
    if (rc === 0) throw httpError(404, "Vaccine not found");
}

export async function dueSoon(days = 30) {
    const d = Number.parseInt(String(days ?? "30"), 10);
    const safe = Number.isFinite(d) && d > 0 && d <= 365 ? d : 30;
    const items = await repo.listVaccinesDueSoon(safe);
    return { days: safe, items };
}
