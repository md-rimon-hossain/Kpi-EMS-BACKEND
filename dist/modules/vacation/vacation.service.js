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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VacationService = void 0;
const vacation_model_1 = require("./vacation.model");
const user_model_1 = require("../user/user.model");
const department_model_1 = require("../department/department.model");
const errorHandler_1 = require("../../middlewares/errorHandler");
const mongoose_1 = __importDefault(require("mongoose"));
const email_util_1 = require("../../utils/email.util");
const vacation_util_1 = require("../../utils/vacation.util");
class VacationService {
    async applyVacation(data) {
        // Validate ObjectId formats
        if (!mongoose_1.default.Types.ObjectId.isValid(data.employeeId)) {
            throw new errorHandler_1.AppError('Invalid employee ID format', 400);
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(data.departmentId)) {
            throw new errorHandler_1.AppError('Invalid department ID format', 400);
        }
        const employee = await user_model_1.User.findById(data.employeeId);
        if (!employee || !employee.isActive) {
            throw new errorHandler_1.AppError('Employee not found', 404);
        }
        const department = await department_model_1.Department.findById(data.departmentId);
        if (!department) {
            throw new errorHandler_1.AppError('Department not found', 404);
        }
        // Check for existing pending/approved_by_chief vacation requests
        const existingPendingVacation = await vacation_model_1.Vacation.findOne({
            employee: data.employeeId,
            status: {
                $in: [vacation_model_1.VacationStatus.PENDING, vacation_model_1.VacationStatus.APPROVED_BY_CHIEF],
            },
        });
        if (existingPendingVacation) {
            throw new errorHandler_1.AppError('You already have a pending vacation request. Please wait until it is fully approved or rejected before applying for a new one.', 400);
        }
        // Check and reset annual vacation if needed
        await (0, vacation_util_1.checkAndResetAnnualLeave)(data.employeeId);
        // Validate dates (no past dates, no weekends)
        const dateValidation = (0, vacation_util_1.validateVacationDates)(new Date(data.startDate), new Date(data.endDate));
        if (!dateValidation.valid) {
            throw new errorHandler_1.AppError(dateValidation.error, 400);
        }
        // Calculate days
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        const workingDays = (0, vacation_util_1.calculateWorkingDays)(start, end);
        if (workingDays === 0) {
            throw new errorHandler_1.AppError('No working days in the selected date range. Friday and Saturday are weekends.', 400);
        }
        // Check balance
        if (!data.isExtension) {
            const balanceValidation = await (0, vacation_util_1.validateVacationBalance)(data.employeeId, workingDays, data.isRewardVacation || false);
            if (!balanceValidation.valid) {
                throw new errorHandler_1.AppError(balanceValidation.error, 400);
            }
        }
        const vacation = await vacation_model_1.Vacation.create({
            employee: data.employeeId,
            department: data.departmentId,
            vacationType: data.vacationType,
            startDate: data.startDate,
            endDate: data.endDate,
            totalDays: totalDays,
            workingDays: workingDays,
            reason: data.reason,
            isRewardVacation: data.isRewardVacation || false,
            isExtension: data.isExtension || false,
        });
        // NOTE: Balance is NOT deducted here on application
        // It will be deducted only when vacation is APPROVED
        // Auto-approval and notification logic based on role
        if (employee.role === user_model_1.UserRole.PRINCIPAL) {
            // Principal's vacation is auto-approved
            vacation.status = vacation_model_1.VacationStatus.APPROVED;
            vacation.reviewedByPrincipal = employee._id;
            vacation.principalRemarks = 'Auto-approved (Principal request)';
            vacation.principalReviewDate = new Date();
            await vacation.save();
            // Deduct balance for approved vacation
            if (!data.isExtension) {
                await (0, vacation_util_1.deductVacationDays)(data.employeeId, workingDays, data.isRewardVacation || false);
            }
            // Send confirmation email
            const vacationType = data.isRewardVacation ? 'Reward' : 'Annual';
            await (0, email_util_1.sendLeaveNotification)(employee.email, 'Vacation Request Auto-Approved', `Your ${vacationType} vacation request (${workingDays} working days) from ${start.toDateString()} to ${end.toDateString()} has been automatically approved.`);
        }
        else if (employee.role === user_model_1.UserRole.CHIEF_INSTRUCTOR) {
            // Chief's vacation goes directly to Principal (skip chief review)
            const principal = await user_model_1.User.findOne({ role: user_model_1.UserRole.PRINCIPAL });
            if (principal) {
                const vacationType = data.isRewardVacation ? 'Reward' : 'Annual';
                await (0, email_util_1.sendLeaveNotification)(principal.email, 'New Vacation Request', `Chief Instructor ${employee.name} has applied for ${vacationType} vacation (${workingDays} working days) from ${start.toDateString()} to ${end.toDateString()}.`);
            }
        }
        else {
            // Regular employee vacation goes to Chief
            const chief = await user_model_1.User.findOne({
                role: user_model_1.UserRole.CHIEF_INSTRUCTOR,
                department: data.departmentId,
            });
            if (chief) {
                const vacationType = data.isRewardVacation ? 'Reward' : 'Annual';
                await (0, email_util_1.sendLeaveNotification)(chief.email, 'New Vacation Request', `${employee.name} has applied for ${vacationType} vacation (${workingDays} working days) from ${start.toDateString()} to ${end.toDateString()}.`);
            }
        }
        return vacation;
    }
    async updateVacation(vacationId, employeeId, data) {
        // Validate ObjectId formats
        if (!mongoose_1.default.Types.ObjectId.isValid(vacationId)) {
            throw new errorHandler_1.AppError('Invalid vacation ID format', 400);
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(employeeId)) {
            throw new errorHandler_1.AppError('Invalid employee ID format', 400);
        }
        const vacation = await vacation_model_1.Vacation.findById(vacationId).populate('employee department');
        if (!vacation) {
            throw new errorHandler_1.AppError('Vacation request not found', 404);
        }
        // Check if employee owns this vacation
        const employeeIdStr = typeof vacation.employee === 'object' && vacation.employee._id
            ? vacation.employee._id.toString()
            : String(vacation.employee);
        if (employeeIdStr !== employeeId) {
            throw new errorHandler_1.AppError('You can only edit your own vacation requests', 403);
        }
        // Only allow editing if vacation is still pending (not yet approved by chief)
        if (vacation.status !== vacation_model_1.VacationStatus.PENDING) {
            throw new errorHandler_1.AppError('Cannot edit vacation request after it has been reviewed by Chief Instructor', 400);
        }
        // Update fields if provided
        if (data.vacationType) {
            vacation.vacationType = data.vacationType;
        }
        if (data.reason) {
            vacation.reason = data.reason;
        }
        // If dates are being updated, recalculate days
        if (data.startDate || data.endDate) {
            const newStartDate = data.startDate
                ? new Date(data.startDate)
                : vacation.startDate;
            const newEndDate = data.endDate
                ? new Date(data.endDate)
                : vacation.endDate;
            // Validate dates
            const dateValidation = (0, vacation_util_1.validateVacationDates)(newStartDate, newEndDate);
            if (!dateValidation.valid) {
                throw new errorHandler_1.AppError(dateValidation.error, 400);
            }
            // Calculate new days
            const diffTime = Math.abs(newEndDate.getTime() - newStartDate.getTime());
            const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            const workingDays = (0, vacation_util_1.calculateWorkingDays)(newStartDate, newEndDate);
            if (workingDays === 0) {
                throw new errorHandler_1.AppError('No working days in the selected date range. Friday and Saturday are weekends.', 400);
            }
            // Check balance with new working days
            const balanceValidation = await (0, vacation_util_1.validateVacationBalance)(employeeId, workingDays, vacation.isRewardVacation);
            if (!balanceValidation.valid) {
                throw new errorHandler_1.AppError(balanceValidation.error, 400);
            }
            vacation.startDate = newStartDate;
            vacation.endDate = newEndDate;
            vacation.totalDays = totalDays;
            vacation.workingDays = workingDays;
        }
        await vacation.save();
        return vacation;
    }
    async updateVacationDates(vacationId, reviewerId, reviewerRole, data) {
        // Validate ObjectId formats
        if (!mongoose_1.default.Types.ObjectId.isValid(vacationId)) {
            throw new errorHandler_1.AppError('Invalid vacation ID format', 400);
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(reviewerId)) {
            throw new errorHandler_1.AppError('Invalid reviewer ID format', 400);
        }
        const vacation = await vacation_model_1.Vacation.findById(vacationId).populate('employee department');
        if (!vacation) {
            throw new errorHandler_1.AppError('Vacation request not found', 404);
        }
        const reviewer = await user_model_1.User.findById(reviewerId);
        if (!reviewer) {
            throw new errorHandler_1.AppError('Reviewer not found', 404);
        }
        // Check authorization
        if (reviewerRole === user_model_1.UserRole.CHIEF_INSTRUCTOR) {
            if (reviewer.role !== user_model_1.UserRole.CHIEF_INSTRUCTOR) {
                throw new errorHandler_1.AppError('Unauthorized', 403);
            }
            // Chief can only edit if status is PENDING or APPROVED_BY_CHIEF
            if (![vacation_model_1.VacationStatus.PENDING, vacation_model_1.VacationStatus.APPROVED_BY_CHIEF].includes(vacation.status)) {
                throw new errorHandler_1.AppError('Cannot edit vacation at this stage', 400);
            }
        }
        else if (reviewerRole === user_model_1.UserRole.PRINCIPAL) {
            if (reviewer.role !== user_model_1.UserRole.PRINCIPAL) {
                throw new errorHandler_1.AppError('Unauthorized', 403);
            }
            // Principal can edit at any stage except REJECTED or fully APPROVED
            if ([vacation_model_1.VacationStatus.REJECTED, vacation_model_1.VacationStatus.APPROVED].includes(vacation.status)) {
                throw new errorHandler_1.AppError('Cannot edit approved or rejected vacation', 400);
            }
        }
        else {
            throw new errorHandler_1.AppError('Unauthorized to edit vacation dates', 403);
        }
        // Update dates if provided
        if (data.startDate || data.endDate) {
            const newStartDate = data.startDate
                ? new Date(data.startDate)
                : vacation.startDate;
            const newEndDate = data.endDate
                ? new Date(data.endDate)
                : vacation.endDate;
            // Validate dates
            const dateValidation = (0, vacation_util_1.validateVacationDates)(newStartDate, newEndDate);
            if (!dateValidation.valid) {
                throw new errorHandler_1.AppError(dateValidation.error, 400);
            }
            // Calculate new days
            const diffTime = Math.abs(newEndDate.getTime() - newStartDate.getTime());
            const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            const workingDays = (0, vacation_util_1.calculateWorkingDays)(newStartDate, newEndDate);
            if (workingDays === 0) {
                throw new errorHandler_1.AppError('No working days in the selected date range. Friday and Saturday are weekends.', 400);
            }
            vacation.startDate = newStartDate;
            vacation.endDate = newEndDate;
            vacation.totalDays = totalDays;
            vacation.workingDays = workingDays;
        }
        // Add remarks if provided
        if (data.remarks) {
            if (reviewerRole === user_model_1.UserRole.CHIEF_INSTRUCTOR) {
                vacation.chiefRemarks = data.remarks;
            }
            else if (reviewerRole === user_model_1.UserRole.PRINCIPAL) {
                vacation.principalRemarks = data.remarks;
            }
        }
        await vacation.save();
        return vacation;
    }
    async reviewVacationByChief(vacationId, chiefId, status, remarks) {
        // Validate ObjectId formats
        if (!mongoose_1.default.Types.ObjectId.isValid(vacationId)) {
            throw new errorHandler_1.AppError('Invalid vacation ID format', 400);
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(chiefId)) {
            throw new errorHandler_1.AppError('Invalid chief ID format', 400);
        }
        const vacation = await vacation_model_1.Vacation.findById(vacationId).populate('employee department');
        if (!vacation) {
            throw new errorHandler_1.AppError('Vacation request not found', 404);
        }
        const chief = await user_model_1.User.findById(chiefId);
        if (!chief || chief.role !== user_model_1.UserRole.CHIEF_INSTRUCTOR) {
            throw new errorHandler_1.AppError('Unauthorized', 403);
        }
        if (vacation.status !== vacation_model_1.VacationStatus.PENDING) {
            throw new errorHandler_1.AppError('Vacation already reviewed', 400);
        }
        vacation.reviewedByChief = chief._id;
        vacation.chiefRemarks = remarks;
        vacation.chiefReviewDate = new Date();
        if (status === vacation_model_1.VacationStatus.APPROVED_BY_CHIEF) {
            vacation.status = vacation_model_1.VacationStatus.APPROVED_BY_CHIEF;
            // Send to Principal
            const principal = await user_model_1.User.findOne({ role: user_model_1.UserRole.PRINCIPAL });
            if (principal) {
                await (0, email_util_1.sendLeaveNotification)(principal.email, 'Vacation Request Awaiting Your Approval', `A vacation request from ${vacation.employee.name} has been approved by Chief Instructor and requires your final approval.`);
            }
            // Notify employee
            await (0, email_util_1.sendLeaveNotification)(vacation.employee.email, 'Vacation Request Approved by Chief', 'Your vacation request has been approved by the Chief Instructor and is pending Principal approval.');
        }
        else if (status === vacation_model_1.VacationStatus.REJECTED) {
            vacation.status = vacation_model_1.VacationStatus.REJECTED;
            // No need to restore balance - it was never deducted on application
            // Notify employee with detailed rejection email
            const { sendVacationRejectionEmail } = await Promise.resolve().then(() => __importStar(require('../../utils/email.util')));
            await sendVacationRejectionEmail(vacation.employee.email, vacation.employee.name, vacation.vacationType, 'Chief Instructor', remarks);
        }
        await vacation.save();
        return vacation;
    }
    async reviewVacationByPrincipal(vacationId, principalId, status, remarks) {
        // Validate ObjectId formats
        if (!mongoose_1.default.Types.ObjectId.isValid(vacationId)) {
            throw new errorHandler_1.AppError('Invalid vacation ID format', 400);
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(principalId)) {
            throw new errorHandler_1.AppError('Invalid principal ID format', 400);
        }
        const vacation = await vacation_model_1.Vacation.findById(vacationId).populate('employee department');
        if (!vacation) {
            throw new errorHandler_1.AppError('Vacation request not found', 404);
        }
        const principal = await user_model_1.User.findById(principalId);
        if (!principal || principal.role !== user_model_1.UserRole.PRINCIPAL) {
            throw new errorHandler_1.AppError('Unauthorized', 403);
        }
        // Principal can review pending or chief-approved vacations
        if (vacation.status !== vacation_model_1.VacationStatus.PENDING &&
            vacation.status !== vacation_model_1.VacationStatus.APPROVED_BY_CHIEF) {
            throw new errorHandler_1.AppError('Vacation already reviewed', 400);
        }
        vacation.reviewedByPrincipal = principal._id;
        vacation.principalRemarks = remarks;
        vacation.principalReviewDate = new Date();
        if (status === vacation_model_1.VacationStatus.APPROVED) {
            vacation.status = vacation_model_1.VacationStatus.APPROVED;
            // Deduct balance NOW on final approval
            if (!vacation.isExtension) {
                // Extract employee ID - handle both populated and unpopulated cases
                const employeeId = typeof vacation.employee === 'object' && vacation.employee._id
                    ? vacation.employee._id.toString()
                    : String(vacation.employee);
                await (0, vacation_util_1.deductVacationDays)(employeeId, vacation.workingDays, vacation.isRewardVacation);
            }
            // Send detailed approval email
            const { sendVacationApprovalEmail } = await Promise.resolve().then(() => __importStar(require('../../utils/email.util')));
            await sendVacationApprovalEmail(vacation.employee.email, vacation.employee.name, vacation.vacationType, vacation.startDate, vacation.endDate, vacation.workingDays, principal.name);
        }
        else if (status === vacation_model_1.VacationStatus.REJECTED) {
            vacation.status = vacation_model_1.VacationStatus.REJECTED;
            // No need to restore balance - it was never deducted on application
            await (0, email_util_1.sendLeaveNotification)(vacation.employee.email, 'Vacation Request Rejected', `Your vacation request has been rejected by the Principal. Remarks: ${remarks || 'N/A'}`);
        }
        await vacation.save();
        return vacation;
    }
    async getVacationById(vacationId) {
        // Validate ObjectId format
        if (!mongoose_1.default.Types.ObjectId.isValid(vacationId)) {
            throw new errorHandler_1.AppError('Invalid vacation ID format', 400);
        }
        const vacation = await vacation_model_1.Vacation.findById(vacationId)
            .populate('employee', 'name email role')
            .populate('department', 'name code')
            .populate('reviewedByChief', 'name email')
            .populate('reviewedByPrincipal', 'name email');
        if (!vacation) {
            throw new errorHandler_1.AppError('Vacation request not found', 404);
        }
        return vacation;
    }
    async getVacationByIdForPDF(vacationId) {
        // Validate ObjectId format
        if (!mongoose_1.default.Types.ObjectId.isValid(vacationId)) {
            throw new errorHandler_1.AppError('Invalid vacation ID format', 400);
        }
        const vacation = await vacation_model_1.Vacation.findById(vacationId)
            .populate('employee', 'name email phone role position jobTitle employmentStatus')
            .populate('department', 'name code')
            .populate('reviewedByChief', 'name email role')
            .populate('reviewedByPrincipal', 'name email role');
        if (!vacation) {
            throw new errorHandler_1.AppError('Vacation request not found', 404);
        }
        return vacation;
    }
    async getAllVacations(filters) {
        const query = {};
        if (filters.status)
            query.status = filters.status;
        if (filters.department)
            query.department = filters.department;
        if (filters.employee)
            query.employee = filters.employee;
        const vacations = await vacation_model_1.Vacation.find(query)
            .populate('employee', 'name email role')
            .populate('department', 'name code')
            .sort({ createdAt: -1 });
        return vacations;
    }
    async getVacationsByEmployee(employeeId) {
        const vacations = await vacation_model_1.Vacation.find({ employee: employeeId })
            .populate('department', 'name code')
            .populate('reviewedByChief', 'name email')
            .populate('reviewedByPrincipal', 'name email')
            .sort({ createdAt: -1 });
        return vacations;
    }
    async getVacationsByDepartment(departmentId) {
        const vacations = await vacation_model_1.Vacation.find({ department: departmentId })
            .populate('employee', 'name email role')
            .populate('reviewedByChief', 'name email')
            .sort({ createdAt: -1 });
        return vacations;
    }
    async getPendingVacationsForChief(chiefId) {
        const chief = await user_model_1.User.findById(chiefId);
        if (!chief || chief.role !== user_model_1.UserRole.CHIEF_INSTRUCTOR) {
            throw new errorHandler_1.AppError('Unauthorized', 403);
        }
        const vacations = await vacation_model_1.Vacation.find({
            department: chief.department,
            status: vacation_model_1.VacationStatus.PENDING,
        })
            .populate('employee', 'name email role')
            .populate('department', 'name code')
            .sort({ createdAt: -1 });
        return vacations;
    }
    async getPendingVacationsForPrincipal() {
        const vacations = await vacation_model_1.Vacation.find({
            status: {
                $in: [vacation_model_1.VacationStatus.PENDING, vacation_model_1.VacationStatus.APPROVED_BY_CHIEF],
            },
        })
            .populate('employee', 'name email role')
            .populate('department', 'name code')
            .populate('reviewedByChief', 'name email')
            .sort({ createdAt: -1 });
        return vacations;
    }
    async getVacationSummary(userId) {
        const user = await user_model_1.User.findById(userId);
        if (!user) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        // Check and reset annual vacation if needed
        await (0, vacation_util_1.checkAndResetAnnualLeave)(userId);
        // Check for reward vacation eligibility
        await (0, vacation_util_1.checkAndAwardRewardVacation)(userId);
        // Get comprehensive summary
        const summary = await (0, vacation_util_1.getUserVacationSummary)(userId);
        return summary;
    }
    async checkRewardEligibility(userId) {
        const user = await user_model_1.User.findById(userId);
        if (!user) {
            throw new errorHandler_1.AppError('User not found', 404);
        }
        const result = await (0, vacation_util_1.checkAndAwardRewardVacation)(userId);
        return result;
    }
    async getVacationStatistics() {
        const totalVacations = await vacation_model_1.Vacation.countDocuments();
        const approvedVacations = await vacation_model_1.Vacation.countDocuments({
            status: vacation_model_1.VacationStatus.APPROVED,
        });
        const pendingVacations = await vacation_model_1.Vacation.countDocuments({
            status: vacation_model_1.VacationStatus.PENDING,
        });
        const rejectedVacations = await vacation_model_1.Vacation.countDocuments({
            status: vacation_model_1.VacationStatus.REJECTED,
        });
        const rewardVacations = await vacation_model_1.Vacation.countDocuments({
            isRewardVacation: true,
            status: vacation_model_1.VacationStatus.APPROVED,
        });
        const totalWorkingDays = await vacation_model_1.Vacation.aggregate([
            { $match: { status: vacation_model_1.VacationStatus.APPROVED } },
            { $group: { _id: null, total: { $sum: '$workingDays' } } },
        ]);
        return {
            total: totalVacations,
            approved: approvedVacations,
            pending: pendingVacations,
            rejected: rejectedVacations,
            rewardVacations: rewardVacations,
            totalWorkingDaysUsed: totalWorkingDays.length > 0 ? totalWorkingDays[0].total : 0,
        };
    }
}
exports.VacationService = VacationService;
//# sourceMappingURL=vacation.service.js.map