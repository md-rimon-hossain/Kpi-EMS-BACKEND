"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const morgan_1 = __importDefault(require("morgan"));
const env_1 = require("./config/env");
const errorHandler_1 = require("./middlewares/errorHandler");
// Import routes
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const user_routes_1 = __importDefault(require("./modules/user/user.routes"));
const department_routes_1 = __importDefault(require("./modules/department/department.routes"));
const vacation_routes_1 = __importDefault(require("./modules/vacation/vacation.routes"));
const inventory_routes_1 = __importDefault(require("./modules/inventory/inventory.routes"));
const lab_routes_1 = __importDefault(require("./modules/lab/lab.routes"));
const loan_routes_1 = __importDefault(require("./modules/loan/loan.routes"));
const chatbot_routes_1 = __importDefault(require("./modules/chatbot/chatbot.routes"));
const app = (0, express_1.default)();
// Security middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: env_1.config.frontend.url,
    credentials: true,
}));
app.use((0, morgan_1.default)('dev')); // Standard Apache combined log format for production
// Body parsing middleware
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, cookie_parser_1.default)());
app.use((0, compression_1.default)());
// Health check
app.get('/health', (_req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString(),
    });
});
// API routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/users', user_routes_1.default);
app.use('/api/departments', department_routes_1.default);
app.use('/api/vacations', vacation_routes_1.default);
app.use('/api/inventory', inventory_routes_1.default);
app.use('/api/labs', lab_routes_1.default);
app.use('/api/loans', loan_routes_1.default);
app.use('/api/chatbot', chatbot_routes_1.default);
// 404 handler
app.use(errorHandler_1.notFound);
// Error handler
app.use(errorHandler_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map