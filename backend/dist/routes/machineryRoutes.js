"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const machineryController_1 = require("../controllers/machineryController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticateJWT, machineryController_1.getInventory);
router.post('/:id/purchase', auth_1.authenticateJWT, auth_1.checkAdmin, machineryController_1.purchaseMachinery);
exports.default = router;
