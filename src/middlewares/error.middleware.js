export function errorHandler(err, req, res, next) {
    // eslint-disable-next-line no-console
    console.error(err);

    const status = Number.isFinite(err.status) ? err.status : 500;

    // Cas typique Postgres: violation UNIQUE email (owners_email_key, code 23505)
    if (err.code === "23505") {
        return res.status(409).json({
            error: "Conflict",
            message: "Duplicate value (unique constraint)",
            detail: err.detail ?? null,
        });
    }

    res.status(status).json({
        error: status >= 500 ? "Internal Server Error" : "Error",
        message: err.message ?? "Unexpected error",
        details: err.details ?? null,
    });
}
