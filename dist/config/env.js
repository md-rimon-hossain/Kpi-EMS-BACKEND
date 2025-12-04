"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GEMINI_API_KEY = exports.FRONTEND_URL = exports.JWT_REFRESH_SECRET = exports.JWT_ACCESS_SECRET = exports.PORT = exports.MONGODB_URI = exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '5000', 10),
    mongodb: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/polytechnic_ems',
    },
    jwt: {
        accessSecret: (process.env.JWT_ACCESS_SECRET ||
            'access-secret-key'),
        refreshSecret: (process.env.JWT_REFRESH_SECRET ||
            'refresh-secret-key'),
        accessExpiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '1h'),
        refreshExpiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d'),
    },
    email: {
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587', 10),
        user: process.env.EMAIL_USER || '',
        password: process.env.EMAIL_PASSWORD || '',
        from: process.env.EMAIL_FROM || 'noreply@polytechnic.edu',
    },
    superAdmin: {
        email: process.env.SUPER_ADMIN_EMAIL || 'admin@college.com',
        password: process.env.SUPER_ADMIN_PASSWORD || 'admin123',
    },
    frontend: {
        url: process.env.FRONTEND_URL || 'http://localhost:3000',
    },
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
        apiKey: process.env.CLOUDINARY_API_KEY || '',
        apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    },
};
// Export specific values for easy access
exports.MONGODB_URI = exports.config.mongodb.uri;
exports.PORT = exports.config.port;
exports.JWT_ACCESS_SECRET = exports.config.jwt.accessSecret;
exports.JWT_REFRESH_SECRET = exports.config.jwt.refreshSecret;
exports.FRONTEND_URL = exports.config.frontend.url;
exports.GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
//# sourceMappingURL=env.js.map