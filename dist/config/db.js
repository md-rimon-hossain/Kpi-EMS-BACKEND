"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("./env");
// Optimized connection options for serverless environments (Vercel)
const connectionOptions = {
    maxPoolSize: 10, // Maintain up to 10 socket connections
    serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
    socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    bufferCommands: false, // Disable mongoose buffering
    retryWrites: true,
    retryReads: true,
};
const connectDB = async () => {
    try {
        // Check if already connected
        if (mongoose_1.default.connection.readyState === 1) {
            console.log('✅ MongoDB already connected');
            return;
        }
        const conn = await mongoose_1.default.connect(env_1.config.mongodb.uri, connectionOptions);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    }
    catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        // In serverless, don't exit process - let it retry
        if (env_1.config.env !== 'production') {
            process.exit(1);
        }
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
// Only set up process handlers in non-serverless environments
if (env_1.config.env !== 'production' || process.env.VERCEL !== '1') {
    process.on('SIGINT', async () => {
        await mongoose_1.default.connection.close();
        console.log('🔌 Mongoose connection closed due to app termination');
        process.exit(0);
    });
}
//# sourceMappingURL=db.js.map