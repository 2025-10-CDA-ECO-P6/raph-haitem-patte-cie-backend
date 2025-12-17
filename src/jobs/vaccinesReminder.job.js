import "dotenv/config";
import { pool } from "../db.js";

/**
 * JOB: Relances vaccins
 * Lance ce script sans démarrer Express.
 *
 * Local:
 *   node src/jobs/vaccinesReminder.job.js
 *
 * Env:
 *   REMINDER_DAYS=30 (par défaut)
 */

function toInt(value, fallback) {
    const n = Number.parseInt(String(value ?? ""), 10);
    return Number.isFinite(n) ? n : fallback;
}

async function listVaccinesDueSoon(days) {
    const sql = `
    SELECT
      vx.id AS vaccine_id,
      vx.name AS vaccine_name,
      vx.reminder_date,
      vx.visit_id,

      v.visit_date,
      v.animal_id,

      a.name AS animal_name,
      a.species AS animal_species,
      a.chip_number,

      o.id AS owner_id,
      o.first_name AS owner_first_name,
      o.last_name AS owner_last_name,
      o.email AS owner_email,
      o.phone AS owner_phone

    FROM vaccines vx
    JOIN visits v   ON v.id = vx.visit_id
    JOIN animals a  ON a.id = v.animal_id
    JOIN owners o   ON o.id = a.owner_id

    WHERE vx.reminder_date IS NOT NULL
      AND vx.reminder_date <= (CURRENT_DATE + $1::int)
    ORDER BY vx.reminder_date ASC, vx.id ASC
  `;

    const r = await pool.query(sql, [days]);
    return r.rows;
}

async function main() {
    const days = Math.max(1, toInt(process.env.REMINDER_DAYS, 30));

    console.log(JSON.stringify({ job: "vaccinesReminder", status: "started", days, at: new Date().toISOString() }));

    try {
        const due = await listVaccinesDueSoon(days);

        // "Préparer et envoyer" (version brief minimale) : log structuré
        for (const item of due) {
            console.log(
                JSON.stringify({
                    job: "vaccinesReminder",
                    action: "notify",
                    reminder_date: item.reminder_date,
                    vaccine: { id: item.vaccine_id, name: item.vaccine_name },
                    animal: { id: item.animal_id, name: item.animal_name, species: item.animal_species, chip_number: item.chip_number },
                    owner: {
                        id: item.owner_id,
                        first_name: item.owner_first_name,
                        last_name: item.owner_last_name,
                        email: item.owner_email,
                        phone: item.owner_phone,
                    },
                    visit: { id: item.visit_id, visit_date: item.visit_date },
                })
            );
        }

        console.log(JSON.stringify({ job: "vaccinesReminder", status: "finished", days, due_count: due.length, at: new Date().toISOString() }));

        await pool.end();
        process.exit(0);
    } catch (err) {
        console.error(JSON.stringify({ job: "vaccinesReminder", status: "failed", error: String(err?.message ?? err) }));
        try {
            await pool.end();
        } catch {}
        process.exit(1);
    }
}

main();
