import { Prisma } from "@prisma/client";

export function serialize(data) {
    if (data === null || data === undefined) return data;

    // BigInt -> Number (ok tant que tes IDs restent "petits")
    if (typeof data === "bigint") return Number(data);

    // Decimal Prisma -> Number
    if (data instanceof Prisma.Decimal) return data.toNumber();

    // Date -> ISO string (ou garde Date si tu préfères)
    if (data instanceof Date) return data.toISOString();

    if (Array.isArray(data)) return data.map(serialize);

    if (typeof data === "object") {
        const out = {};
        for (const [k, v] of Object.entries(data)) out[k] = serialize(v);
        return out;
    }

    return data;
}
