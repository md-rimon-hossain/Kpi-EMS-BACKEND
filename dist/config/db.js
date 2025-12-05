"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("./env");
const connectDB = async () => {
    try {
        await mongoose_1.default.connect(env_1.config.mongodb.uri);
        console.log('✅ Database connected successfully');
    }
    catch (error) {
        console.error('❌ Database connection failed:', error);
        process.exit(1);
    }
};
exports.default = connectDB;
mongoose_1.default.connection.on('connected', () => {
    console.log('📡 Mongoose connected to DB');
});
mongoose_1.default.connection.on('error', (err) => {
    console.error(`❌ Mongoose connection error: ${err}`);
});
mongoose_1.default.connection.on('disconnected', () => {
    console.warn('⚠️ Mongoose disconnected');
});
// Only set up process handlers in non-serverless environments
if (env_1.config.env !== 'production' || process.env.VERCEL !== '1') {
    process.on('SIGINT', async () => {
        await mongoose_1.default.connection.close();
        console.log('🔌 Mongoose connection closed due to app termination');
        process.exit(0);
    });
}
//# sourceMappingURL=db.js.map