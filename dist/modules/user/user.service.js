"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const user_model_1 = require("./user.model");
const errorHandler_1 = require("../../middlewares/errorHandler");
const department_model_1 = require("../department/department.model");
const email_util_1 = require("../../utils/email.util");
const verificationCode_util_1 = require("../../utils/verificationCode.util");
const cloudinary_util_1 = require("../../utils/cloudinary.util");
const crypto_1 = __importDefault(require("crypto"));
class UserService {
    constructor() {
        // Temporary storage for verified Gmails (valid for 30 minutes)
        this.verifiedGmails = new Map();
    }
    async createUser(data, imageBuffer) {
        const existingUser = await user_model_1.User.findOne({ email: data.email });
        if (existingUser) {
            throw new errorHandler_1.AppError('Email already exists', 400);
        }
        // Super admins and Registrar Heads don't need email verification
        const isSuperAdmin = data.role === user_model_1.UserRole.SUPER_ADMIN ||
            data.role === user_model_1.UserRole.REGISTRAR_HEAD;
        // Validate Gmail address (skip for super admin and registrar head)
        if (!isSuperAdmin && !data.email.endsWith('@gmail.com')) {
            throw new errorHandler_1.AppError('Only Gmail addresses are allowed for registration', 400);
        }
        // For regular users, require Gmail verification via code
        if (!isSuperAdmin) {
            if (!data.gmailVerified && !this.isGmailVerified(data.email)) {
                throw new errorHandler_1.AppError('Gmail address must be verified before creating user. Please send and verify the Gmail verification code first.', 400);
            }
            // Remove from verified list after successful user creation
            this.verifiedGmails.delete(data.email.toLowerCase());
        }
        // Verify department exists
        if (data.department) {
            const department = await department_model_1.Department.findById(data.department);
            if (!department) {
                throw new errorHandler_1.AppError('Department not found', 404);
            }
        }
        // Upload profile image to Cloudinary if provided
        let profileImage;
        let profileImagePublicId;
        if (imageBuffer) {
            const uploadResult = await cloudinary_util_1.CloudinaryUtil.uploadImage(imageBuffer, 'users/profiles');
            profileImage = uploadResult.url;
            profileImagePublicId = uploadResult.publicId;
        }
        // Super admins are pre-verified
        // Regular users who verified their Gmail with OTP are also pre-verified
        const user = await user_model_1.User.create({
            ...data,
            profileImage,
            profileImagePublicId,
            isEmailVerified: true, // Already verified via Gmail OTP or is super admin
        });
        return user;
    }
    async getAllUsers(filters) {
        const query = {};
        if (filters.role)
            query.role = filters.role;
        if (filters.department)
            query.department = filters.department;
        if (filters.isActive !== undefined)
            query.isActive = filters.isActive;
        const users = await user_model_1.User.find(query)
            .populate('department', 'name code')
            .select('-password -refreshToken')
            .sort({ createdAt: -1 });
        return users;
    }
    async getUserById(id) {
        const user = await user_model_1.User.findById(id)
            .populate('department', 'name code')
            .select('-password -refreshToken');
        if (!user) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        return user;
    }
    async updateUser(id, data, imageBuffer) {
        // Get existing user to handle image deletion if needed
        const existingUser = await user_model_1.User.findById(id).select('+profileImagePublicId');
        if (!existingUser) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        // Handle profile image update
        if (imageBuffer) {
            // Delete old image from Cloudinary if exists
            if (existingUser.profileImagePublicId) {
                await cloudinary_util_1.CloudinaryUtil.deleteImage(existingUser.profileImagePublicId);
            }
            // Upload new image
            const uploadResult = await cloudinary_util_1.CloudinaryUtil.uploadImage(imageBuffer, 'users/profiles');
            data.profileImage = uploadResult.url;
            data.profileImagePublicId = uploadResult.publicId;
        }
        // Verify department if provided
        if (data.department) {
            const department = await department_model_1.Department.findById(data.department);
            if (!department) {
                throw new errorHandler_1.AppError('Department not found', 404);
            }
        }
        const user = await user_model_1.User.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true,
        })
            .populate('department', 'name code')
            .select('-password -refreshToken');
        if (!user) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        return user;
    }
    async deleteUser(id) {
        const user = await user_model_1.User.findById(id).select('+profileImagePublicId');
        if (!user) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        // Delete profile image from Cloudinary if exists
        if (user.profileImagePublicId) {
            await cloudinary_util_1.CloudinaryUtil.deleteImage(user.profileImagePublicId);
        }
        await user_model_1.User.findByIdAndDelete(id);
    }
    async updateLeaveBalance(userId, amount) {
        const user = await user_model_1.User.findById(userId);
        if (!user) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        user.vacationBalance = Math.max(0, user.vacationBalance + amount);
        await user.save();
        return user;
    }
    async getUsersByDepartment(departmentId) {
        const users = await user_model_1.User.find({
            department: departmentId,
            isActive: true,
        }).select('-password -refreshToken');
        return users;
    }
    async verifyEmail(token) {
        const hashedToken = crypto_1.default.createHash('sha256').update(token).digest('hex');
        const user = await user_model_1.User.findOne({
            emailVerificationToken: hashedToken,
            emailVerificationExpires: { $gt: Date.now() },
        }).select('+emailVerificationToken +emailVerificationExpires');
        if (!user) {
            throw new errorHandler_1.AppError('Invalid or expired verification token', 400);
        }
        user.isEmailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save();
        return user;
    }
    async resendVerificationEmail(userId) {
        const user = await user_model_1.User.findById(userId).select('+emailVerificationToken +emailVerificationExpires');
        if (!user) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        if (user.isEmailVerified) {
            throw new errorHandler_1.AppError('Email already verified', 400);
        }
        // Generate new verification token
        const verificationToken = crypto_1.default.randomBytes(32).toString('hex');
        const hashedToken = crypto_1.default
            .createHash('sha256')
            .update(verificationToken)
            .digest('hex');
        user.emailVerificationToken = hashedToken;
        user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        await user.save();
        // Send verification email
        await (0, email_util_1.sendEmailVerification)(user.email, verificationToken, user.name);
    }
    async sendGmailVerificationCode(email) {
        // Validate Gmail format
        if (!email.endsWith('@gmail.com')) {
            throw new errorHandler_1.AppError('Only Gmail addresses are allowed', 400);
        }
        // Check if email already exists
        const existingUser = await user_model_1.User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            throw new errorHandler_1.AppError('Email already registered', 400);
        }
        // Check if there's already a pending code
        if ((0, verificationCode_util_1.hasPendingCode)(email)) {
            const timeRemaining = (0, verificationCode_util_1.getCodeTimeRemaining)(email);
            throw new errorHandler_1.AppError(`A verification code was already sent. Please wait ${timeRemaining} seconds before requesting a new code.`, 429);
        }
        // Generate 6-digit code
        const code = (0, verificationCode_util_1.generateVerificationCode)();
        // Store code
        (0, verificationCode_util_1.storeVerificationCode)(email, code);
        // Send email with code
        try {
            await (0, email_util_1.sendGmailVerificationCode)(email, code);
        }
        catch (error) {
            throw new errorHandler_1.AppError('Failed to send verification code. Please check if the Gmail address is valid.', 500);
        }
        return {
            expiresIn: 600, // 10 minutes in seconds
        };
    }
    async verifyGmailCode(email, code) {
        const isValid = (0, verificationCode_util_1.verifyCode)(email, code);
        if (isValid) {
            // Mark email as verified in temporary storage
            this.markGmailAsVerified(email);
        }
        return isValid;
    }
    markGmailAsVerified(email) {
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
        this.verifiedGmails.set(email.toLowerCase(), expiresAt);
        // Cleanup expired entries
        this.cleanupVerifiedGmails();
    }
    isGmailVerified(email) {
        const expiresAt = this.verifiedGmails.get(email.toLowerCase());
        if (!expiresAt) {
            return false;
        }
        // Check if expired
        if (new Date() > expiresAt) {
            this.verifiedGmails.delete(email.toLowerCase());
            return false;
        }
        return true;
    }
    cleanupVerifiedGmails() {
        const now = new Date();
        for (const [email, expiresAt] of this.verifiedGmails.entries()) {
            if (now > expiresAt) {
                this.verifiedGmails.delete(email);
            }
        }
    }
}
exports.UserService = UserService;
//# sourceMappingURL=user.service.js.map