"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const clientController_1 = require("../controllers/clientController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticateJWT, clientController_1.getClients);
router.post('/', auth_1.authenticateJWT, auth_1.checkAdmin, clientController_1.createClient);
exports.default = router;
