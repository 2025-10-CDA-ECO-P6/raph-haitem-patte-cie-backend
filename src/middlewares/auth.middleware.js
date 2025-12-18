import { verifyToken } from "../utils/jwt.js";


export function authMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Unauthorized",
                message: "Token manquant ou format invalide",
            });
        }

        const token = authHeader.substring(7);

        const decoded = verifyToken(token);

        req.user = {
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role,
        };

        next();
    } catch (err) {
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({
                error: "Unauthorized",
                message: "Token expiré",
            });
        }

        if (err.name === "JsonWebTokenError") {
            return res.status(401).json({
                error: "Unauthorized",
                message: "Token invalide",
            });
        }

        return res.status(401).json({
            error: "Unauthorized",
            message: "Erreur d'authentification",
        });
    }
}

export function roleMiddleware(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: "Unauthorized",
                message: "Authentification requise",
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: "Forbidden",
                message: "Vous n'avez pas les permissions nécessaires",
            });
        }

        next();
    };
}
