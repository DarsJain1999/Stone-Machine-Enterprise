"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDesignTokens = exports.getStatusColor = void 0;
const design_tokens_json_1 = __importDefault(require("../config/design-tokens.json"));
const getStatusColor = (status) => {
    const colors = design_tokens_json_1.default.statusColors;
    return colors[status] || design_tokens_json_1.default.colors.secondary;
};
exports.getStatusColor = getStatusColor;
const getDesignTokens = () => {
    return design_tokens_json_1.default;
};
exports.getDesignTokens = getDesignTokens;
