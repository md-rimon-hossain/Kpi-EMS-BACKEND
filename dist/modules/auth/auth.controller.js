"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("./auth.service");
const express_validator_1 = require("express-validator");
const errorHandler_1 = require("../../middlewares/errorHandler");
const authService = new auth_service_1.AuthService();
class AuthController {
    async register(req, res, next) {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                throw new errorHandler_1.AppError(errors
                    .array()
                    .map((e) => e.msg)
                    .join(', '), 400);
            }
            const { user, accessToken, refreshToken } = await authService.register(req.body);
            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: {
                    user,
                    accessToken,
                    refreshToken,
                },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async login(req, res, next) {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                throw new errorHandler_1.AppError(errors
                    .array()
                    .map((e) => e.msg)
                    .join(', '), 400);
            }
            const { email, password } = req.body;
            const { user, accessToken, refreshToken } = await authService.login(email, password);
            res.json({
                success: true,
                message: 'Login successful',
                data: {
                    user,
                    accessToken,
                    refreshToken,
                },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                throw new errorHandler_1.AppError('Refresh token is required', 400);
            }
            const tokens = await authService.refreshToken(refreshToken);
            res.json({
                success: true,
                message: 'Token refreshed successfully',
                data: tokens,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async forgotPassword(req, res, next) {
        try {
            const { email } = req.body;
            if (!email) {
                throw new errorHandler_1.AppError('Email is required', 400);
            }
            await authService.forgotPassword(email);
            res.json({
                success: true,
                message: 'Password reset link sent to your email',
            });
        }
        catch (error) {
            next(error);
        }
    }
    async resetPassword(req, res, next) {
        try {
            const { token, newPassword } = req.body;
            if (!token || !newPassword) {
                throw new errorHandler_1.AppError('Token and new password are required', 400);
            }
            await authService.resetPassword(token, newPassword);
            res.json({
                success: true,
                message: 'Password reset successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    async changePassword(req, res, next) {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                throw new errorHandler_1.AppError(errors
                    .array()
                    .map((e) => e.msg)
                    .join(', '), 400);
            }
            const { currentPassword, newPassword } = req.body;
            await authService.changePassword(req.user.id, currentPassword, newPassword);
            res.json({
                success: true,
                message: 'Password changed successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    async logout(req, res, next) {
        try {
            await authService.logout(req.user.id);
            res.json({
                success: true,
                message: 'Logout successful',
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getMe(req, res, next) {
        try {
            const { User } = await Promise.resolve().then(() => __importStar(require('../user/user.model')));
            const user = await User.findById(req.user.id)
                .populate('department', 'name code')
                .select('-password -refreshToken');
            if (!user) {
                throw new errorHandler_1.AppError('User not found', 404);
            }
            res.json({
                success: true,
                data: { user },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async verifyEmail(req, res, next) {
        try {
            const { token } = req.body;
            if (!token) {
                throw new errorHandler_1.AppError('Verification token is required', 400);
            }
            const { UserService } = await Promise.resolve().then(() => __importStar(require('../user/user.service')));
            const userService = new UserService();
            const user = await userService.verifyEmail(token);
            res.json({
                success: true,
                message: 'Email verified successfully. You can now login to the system.',
                data: { user },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async resendVerification(req, res, next) {
        try {
            const { UserService } = await Promise.resolve().then(() => __importStar(require('../user/user.service')));
            const userService = new UserService();
            await userService.resendVerificationEmail(req.user.id);
            res.json({
                success: true,
                message: 'Verification email sent successfully. Please check your inbox.',
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=auth.controller.js.map