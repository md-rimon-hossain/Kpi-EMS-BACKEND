"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const user_model_1 = require("../modules/user/user.model");
const errorHandler_1 = require("./errorHandler");
const authenticate = async (req, _res, next) => {
    try {
        let token;
        // Check for token in Authorization header
        if (req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) {
            throw new errorHandler_1.AppError('Not authorized, no token provided', 401);
        }
        // Verify token
        const decoded = jsonwebtoken_1.default.verify(token, env_1.config.jwt.accessSecret);
        // Check if user still exists
        const user = await user_model_1.User.findById(decoded.id).select('-password');
        if (!user || !user.isActive) {
            throw new errorHandler_1.AppError('User no longer exists or is inactive', 401);
        }
        req.user = {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
        };
        next();
    }
    catch (error) {
        if (error.name === 'JsonWebTokenError') {
            next(new errorHandler_1.AppError('Invalid token', 401));
        }
        else if (error.name === 'TokenExpiredError') {
            next(new errorHandler_1.AppError('Token expired', 401));
        }
        else {
            next(error);
        }
    }
};
exports.authenticate = authenticate;
const authorize = (...roles) => {
    return (req, _res, next) => {
        if (!req.user) {
            throw new errorHandler_1.AppError('Not authenticated', 401);
        }
        if (!roles.includes(req.user.role)) {
            throw new errorHandler_1.AppError('You do not have permission to perform this action', 403);
        }
        next();
    };
};
exports.authorize = authorize;
//# sourceMappingURL=auth.middleware.js.map