"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const user_model_1 = require("../user/user.model");
const errorHandler_1 = require("../../middlewares/errorHandler");
const jwt_util_1 = require("../../utils/jwt.util");
const email_util_1 = require("../../utils/email.util");
const crypto_1 = __importDefault(require("crypto"));
class AuthService {
    async register(data) {
        const existingUser = await user_model_1.User.findOne({ email: data.email });
        if (existingUser) {
            throw new errorHandler_1.AppError('Email already registered', 400);
        }
        // Super admins and Registrar Heads are pre-verified, don't need email verification
        const isSuperAdmin = data.role === user_model_1.UserRole.SUPER_ADMIN ||
            data.role === user_model_1.UserRole.REGISTRAR_HEAD;
        const newUser = await user_model_1.User.create({
            ...data,
            isEmailVerified: isSuperAdmin, // Super admin and Registrar Head are pre-verified
        });
        // Populate department before returning
        const user = await user_model_1.User.findById(newUser._id).populate('department', 'name code');
        if (!user) {
            throw new errorHandler_1.AppError('Failed to create user', 500);
        }
        const tokenPayload = {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
        };
        const accessToken = (0, jwt_util_1.generateAccessToken)(tokenPayload);
        const refreshToken = (0, jwt_util_1.generateRefreshToken)(tokenPayload);
        // Save refresh token
        user.refreshToken = refreshToken;
        await user.save();
        return { user, accessToken, refreshToken };
    }
    async login(email, password) {
        const user = await user_model_1.User.findOne({ email })
            .select('+password')
            .populate('department', 'name code');
        if (!user || !user.isActive) {
            throw new errorHandler_1.AppError('Invalid credentials', 401);
        }
        // Check if email is verified
        if (!user.isEmailVerified) {
            throw new errorHandler_1.AppError('Please verify your email address before logging in. Check your email for the verification link.', 403);
        }
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            throw new errorHandler_1.AppError('Invalid credentials', 401);
        }
        const tokenPayload = {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
        };
        const accessToken = (0, jwt_util_1.generateAccessToken)(tokenPayload);
        const refreshToken = (0, jwt_util_1.generateRefreshToken)(tokenPayload);
        // Save refresh token
        user.refreshToken = refreshToken;
        await user.save();
        // Remove password from output
        user.password = undefined;
        return { user, accessToken, refreshToken };
    }
    async refreshToken(token) {
        try {
            const decoded = (0, jwt_util_1.verifyRefreshToken)(token);
            const user = await user_model_1.User.findById(decoded.id).select('+refreshToken');
            if (!user || !user.isActive || user.refreshToken !== token) {
                throw new errorHandler_1.AppError('Invalid refresh token', 401);
            }
            const tokenPayload = {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
            };
            const accessToken = (0, jwt_util_1.generateAccessToken)(tokenPayload);
            const refreshToken = (0, jwt_util_1.generateRefreshToken)(tokenPayload);
            user.refreshToken = refreshToken;
            await user.save();
            return { accessToken, refreshToken };
        }
        catch (error) {
            throw new errorHandler_1.AppError('Invalid refresh token', 401);
        }
    }
    async forgotPassword(email) {
        const user = await user_model_1.User.findOne({ email }).select('+resetPasswordToken +resetPasswordExpires');
        if (!user) {
            // Don't reveal if user exists
            return;
        }
        // Generate reset token
        const resetToken = crypto_1.default.randomBytes(32).toString('hex');
        user.resetPasswordToken = crypto_1.default
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');
        user.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour
        await user.save();
        // Send email
        await (0, email_util_1.sendPasswordResetEmail)(user.email, resetToken);
    }
    async resetPassword(token, newPassword) {
        const hashedToken = crypto_1.default.createHash('sha256').update(token).digest('hex');
        const user = await user_model_1.User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() },
        }).select('+resetPasswordToken +resetPasswordExpires');
        if (!user) {
            throw new errorHandler_1.AppError('Invalid or expired reset token', 400);
        }
        user.password = newPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
    }
    async changePassword(userId, currentPassword, newPassword) {
        const user = await user_model_1.User.findById(userId).select('+password');
        if (!user) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        const isPasswordValid = await user.comparePassword(currentPassword);
        if (!isPasswordValid) {
            throw new errorHandler_1.AppError('Current password is incorrect', 400);
        }
        user.password = newPassword;
        await user.save();
    }
    async logout(userId) {
        await user_model_1.User.findByIdAndUpdate(userId, { refreshToken: undefined });
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map