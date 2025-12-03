"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const user_service_1 = require("./user.service");
const errorHandler_1 = require("../../middlewares/errorHandler");
const userService = new user_service_1.UserService();
class UserController {
    async createUser(req, res, next) {
        try {
            const user = await userService.createUser(req.body);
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
            const { role, department, isActive } = req.query;
            const users = await userService.getAllUsers({
                role: role,
                department: department,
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
            const user = await userService.updateUser(req.params.id, req.body);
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