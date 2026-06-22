"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/report', auth_1.authenticateJWT, auth_1.checkAdmin, adminController_1.getAdminReport);
exports.default = router;
