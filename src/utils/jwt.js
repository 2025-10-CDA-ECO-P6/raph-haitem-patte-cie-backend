import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "patte-cie-secret-dev-only";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

console.log("JWT_SECRET:", JWT_SECRET);
console.log("JWT_EXPIRES_IN:", JWT_EXPIRES_IN);
console.log("Type of JWT_EXPIRES_IN:", typeof JWT_EXPIRES_IN);

export function generateToken(payload) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token) {
    return jwt.verify(token, JWT_SECRET);
} 