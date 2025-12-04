"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const chatbot_controller_1 = require("./chatbot.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// All chatbot routes require authentication
router.use(auth_middleware_1.authenticate);
// Send message to chatbot
router.post('/message', (req, res, next) => chatbot_controller_1.chatbotController.sendMessage(req, res, next));
// Get quick suggestions
router.get('/suggestions', (req, res, next) => chatbot_controller_1.chatbotController.getQuickSuggestions(req, res, next));
// Get user context
router.get('/context', (req, res, next) => chatbot_controller_1.chatbotController.getUserContext(req, res, next));
exports.default = router;
//# sourceMappingURL=chatbot.routes.js.map