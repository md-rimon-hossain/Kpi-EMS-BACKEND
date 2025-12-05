"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const db_1 = __importDefault(require("./config/db"));
const initSuperAdmin_1 = require("./scripts/initSuperAdmin");
const startServer = async () => {
    try {
        // Connect to database
        await (0, db_1.default)();
        // Initialize Super Admin on first run
        await (0, initSuperAdmin_1.initSuperAdmin)();
        // Start server
        app_1.default.listen(env_1.config.port, () => {
            console.log(`
╔══════════════════════════════════════════════╗
║  🎓 Polytechnic EMS Backend Server          ║
║  🚀 Server running on port ${env_1.config.port}           ║
║  🌍 Environment: ${env_1.config.env}              ║
║  📡 Database: Connected                      ║
╚══════════════════════════════════════════════╝
      `);
        });
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=server.js.map