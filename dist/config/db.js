"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("./env");
const connectDB = async () => {
    try {
        const conn = await mongoose_1.default.connect(env_1.config.mongodb.uri);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    }
    catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};
exports.connectDB = connectDB;
mongoose_1.default.connection.on('connected', () => {
    console.log('📡 Mongoose connected to DB');
});
mongoose_1.default.connection.on('error', (err) => {
    console.error(`❌ Mongoose connection error: ${err}`);
});
mongoose_1.default.connection.on('disconnected', () => {
    console.warn('⚠️ Mongoose disconnected');
});
process.on('SIGINT', async () => {
    await mongoose_1.default.connection.close();
    console.log('🔌 Mongoose connection closed due to app termination');
    process.exit(0);
});
//# sourceMappingURL=db.js.map