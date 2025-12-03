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
exports.UserController = void 0;
const user_service_1 = require("./user.service");
const errorHandler_1 = require("../../middlewares/errorHandler");
const userService = new user_service_1.UserService();
class UserController {
    async createUser(req, res, next) {
        try {
            const imageBuffer = req.file?.buffer;
            // Parse FormData fields
            const userData = { ...req.body };
            // Convert gmailVerified string to boolean
            if (userData.gmailVerified !== undefined) {
                userData.gmailVerified = userData.gmailVerified === 'true';
            }
            // Parse emergencyContact if it's a JSON string
            if (userData.emergencyContact &&
                typeof userData.emergencyContact === 'string') {
                try {
                    userData.emergencyContact = JSON.parse(userData.emergencyContact);
                }
                catch (e) {
                    // Keep as is if parsing fails
                }
            }
            const user = await userService.createUser(userData, imageBuffer);
            res.status(201).json({
                success: true,
                message: 'User created successfully',
                data: { user },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getAllUsers(req, res, next) {
        try {
            const user = req.user;
            const { role, department, isActive } = req.query;
            let departmentFilter = department;
            // Chief Instructor and General Head can only see users from their department
            if (user &&
                (user.role === 'chief_instructor' || user.role === 'general_head')) {
                // Fetch user's department from database
                const User = (await Promise.resolve().then(() => __importStar(require('./user.model')))).User;
                const fullUser = await User.findById(user.id).select('department');
                if (fullUser && fullUser.department) {
                    departmentFilter = fullUser.department.toString();
                }
            }
            const users = await userService.getAllUsers({
                role: role,
                department: departmentFilter,
                isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
            });
            res.json({
                success: true,
                count: users.length,
                data: { users },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getUserById(req, res, next) {
        try {
            const user = await userService.getUserById(req.params.id);
            res.json({
                success: true,
                data: { user },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async updateUser(req, res, next) {
        try {
            const imageBuffer = req.file?.buffer;
            const user = await userService.updateUser(req.params.id, req.body, imageBuffer);
            res.json({
                success: true,
                message: 'User updated successfully',
                data: { user },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async deleteUser(req, res, next) {
        try {
            await userService.deleteUser(req.params.id);
            res.json({
                success: true,
                message: 'User deleted successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    async updateLeaveBalance(req, res, next) {
        try {
            const { amount } = req.body;
            if (amount === undefined) {
                throw new errorHandler_1.AppError('Amount is required', 400);
            }
            const user = await userService.updateLeaveBalance(req.params.id, amount);
            res.json({
                success: true,
                message: 'Vacation balance updated successfully',
                data: { user },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async sendGmailVerificationCode(req, res, next) {
        try {
            const { email } = req.body;
            if (!email) {
                throw new errorHandler_1.AppError('Email is required', 400);
            }
            const result = await userService.sendGmailVerificationCode(email);
            res.json({
                success: true,
                message: 'Verification code sent to Gmail address',
                data: result,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async verifyGmailCode(req, res, next) {
        try {
            const { email, code } = req.body;
            if (!email || !code) {
                throw new errorHandler_1.AppError('Email and verification code are required', 400);
            }
            const isValid = await userService.verifyGmailCode(email, code);
            if (!isValid) {
                throw new errorHandler_1.AppError('Invalid or expired verification code', 400);
            }
            res.json({
                success: true,
                message: 'Gmail verified successfully',
                data: { verified: true },
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.UserController = UserController;
//# sourceMappingURL=user.controller.js.map