"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkAdmin = exports.authenticateJWT = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const client_1 = require("@prisma/client");
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
        const token = authHeader.split(' ')[1];
        const secret = process.env.JWT_SECRET || 'stone_portal_secret_key_2026';
        jsonwebtoken_1.default.verify(token, secret, (err, user) => {
            if (err) {
                return res.sendStatus(403);
            }
            req.user = user;
            next();
        });
    }
    else {
        res.sendStatus(401);
    }
};
exports.authenticateJWT = authenticateJWT;
const checkAdmin = (req, res, next) => {
    if (req.user && req.user.role === client_1.Role.ADMIN) {
        next();
    }
    else {
        res.status(403).json({ message: 'Access denied. Admin role required.' });
    }
};
exports.checkAdmin = checkAdmin;
