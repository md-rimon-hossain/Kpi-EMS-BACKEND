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
exports.VacationController = void 0;
const vacation_service_1 = require("./vacation.service");
const errorHandler_1 = require("../../middlewares/errorHandler");
const vacation_model_1 = require("./vacation.model");
const vacationService = new vacation_service_1.VacationService();
class VacationController {
    async applyVacation(req, res, next) {
        try {
            const vacation = await vacationService.applyVacation({
                ...req.body,
                employeeId: req.user.id,
            });
            res.status(201).json({
                success: true,
                message: 'Vacation application submitted successfully',
                data: { vacation },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async updateVacation(req, res, next) {
        try {
            const { vacationType, startDate, endDate, reason } = req.body;
            const vacation = await vacationService.updateVacation(req.params.id, req.user.id, { vacationType, startDate, endDate, reason });
            res.json({
                success: true,
                message: 'Vacation request updated successfully',
                data: { vacation },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async updateVacationDates(req, res, next) {
        try {
            const { startDate, endDate, remarks } = req.body;
            const vacation = await vacationService.updateVacationDates(req.params.id, req.user.id, req.user.role, { startDate, endDate, remarks });
            res.json({
                success: true,
                message: 'Vacation dates updated successfully',
                data: { vacation },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async reviewByChief(req, res, next) {
        try {
            const { status, remarks } = req.body;
            if (!status) {
                throw new errorHandler_1.AppError('Status is required', 400);
            }
            const vacation = await vacationService.reviewVacationByChief(req.params.id, req.user.id, status, remarks);
            res.json({
                success: true,
                message: 'Vacation reviewed successfully',
                data: { vacation },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async reviewByPrincipal(req, res, next) {
        try {
            const { status, remarks } = req.body;
            console.log('=== Principal Review Request ===');
            console.log('Vacation ID from params:', req.params.id);
            console.log('Principal ID from user:', req.user?.id);
            console.log('Status:', status);
            console.log('User object:', req.user);
            if (!status) {
                throw new errorHandler_1.AppError('Status is required', 400);
            }
            if (!req.user || !req.user.id) {
                throw new errorHandler_1.AppError('User not authenticated', 401);
            }
            const vacation = await vacationService.reviewVacationByPrincipal(req.params.id, req.user.id, status, remarks);
            res.json({
                success: true,
                message: 'Vacation reviewed successfully',
                data: { vacation },
            });
        }
        catch (error) {
            console.error('Principal review error:', error);
            next(error);
        }
    }
    async getVacationById(req, res, next) {
        try {
            const vacation = await vacationService.getVacationById(req.params.id);
            // Check if user is the owner or has permission to view all vacations
            const userId = req.user.id;
            const isOwner = vacation.employee._id.toString() === userId;
            const hasViewAllPermission = req.user.role &&
                ['super_admin', 'principal', 'chief_instructor'].includes(req.user.role);
            if (!isOwner && !hasViewAllPermission) {
                res.status(403).json({
                    success: false,
                    message: 'Access denied: You can only view your own vacation requests',
                });
                return;
            }
            res.json({
                success: true,
                data: { vacation },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getAllVacations(req, res, next) {
        try {
            const { status, department, employee } = req.query;
            const vacations = await vacationService.getAllVacations({
                status: status,
                department: department,
                employee: employee,
            });
            res.json({
                success: true,
                count: vacations.length,
                data: { vacations },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getMyVacations(req, res, next) {
        try {
            const vacations = await vacationService.getVacationsByEmployee(req.user.id);
            res.json({
                success: true,
                count: vacations.length,
                data: { vacations },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getVacationsByDepartment(req, res, next) {
        try {
            const vacations = await vacationService.getVacationsByDepartment(req.params.departmentId);
            res.json({
                success: true,
                count: vacations.length,
                data: { vacations },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getPendingForChief(req, res, next) {
        try {
            const vacations = await vacationService.getPendingVacationsForChief(req.user.id);
            res.json({
                success: true,
                count: vacations.length,
                data: { vacations },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getPendingForPrincipal(_req, res, next) {
        try {
            const vacations = await vacationService.getPendingVacationsForPrincipal();
            res.json({
                success: true,
                count: vacations.length,
                data: { vacations },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getVacationSummary(req, res, next) {
        try {
            const userId = req.params.userId || req.user.id;
            const summary = await vacationService.getVacationSummary(userId);
            res.json({
                success: true,
                data: { summary },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async checkRewardEligibility(req, res, next) {
        try {
            const userId = req.params.userId || req.user.id;
            const result = await vacationService.checkRewardEligibility(userId);
            res.json({
                success: true,
                data: result,
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getStatistics(_req, res, next) {
        try {
            const statistics = await vacationService.getVacationStatistics();
            res.json({
                success: true,
                data: { statistics },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async downloadPDF(req, res, next) {
        try {
            const vacationId = req.params.id;
            const userId = req.user.id;
            // Get vacation details with populated fields
            const vacation = await vacationService.getVacationByIdForPDF(vacationId);
            // Check if user has permission to download (only approved vacations and own requests)
            if (vacation.status !== vacation_model_1.VacationStatus.APPROVED) {
                throw new errorHandler_1.AppError('PDF can only be downloaded for approved vacations', 403);
            }
            // Allow employee or admins to download
            const isOwner = vacation.employee._id.toString() === userId;
            const isAdmin = ['super_admin', 'principal', 'general_shakha'].includes(req.user.role);
            if (!isOwner && !isAdmin) {
                throw new errorHandler_1.AppError('You do not have permission to download this vacation approval', 403);
            }
            // Import PDF service dynamically
            const { VacationPDFService } = await Promise.resolve().then(() => __importStar(require('../../utils/pdf.util')));
            // Generate and send PDF
            VacationPDFService.generateApprovalLetter(vacation, res);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.VacationController = VacationController;
//# sourceMappingURL=vacation.controller.js.map