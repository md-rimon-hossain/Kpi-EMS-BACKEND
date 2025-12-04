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
exports.loanController = exports.LoanController = void 0;
const loan_service_1 = require("./loan.service");
const errorHandler_1 = require("../../middlewares/errorHandler");
class LoanController {
    // Create loan request
    async createLoan(req, res, next) {
        try {
            const user = req.user;
            // Only Chief Instructors and Craft Instructors can request loans
            if (user &&
                user.role !== 'chief_instructor' &&
                user.role !== 'craft_instructor') {
                throw new errorHandler_1.AppError('Only Chief Instructors and Craft Instructors can request inventory loans', 403);
            }
            // Validate required fields
            if (!req.body.sourceLab) {
                throw new errorHandler_1.AppError('Source lab (lab that has the item) is required', 400);
            }
            if (!req.body.destinationLab) {
                throw new errorHandler_1.AppError('Destination lab (lab that needs the item) is required', 400);
            }
            // Verify the inventory item belongs to the source lab
            const InventoryItem = (await Promise.resolve().then(() => __importStar(require('../inventory/inventory.model'))))
                .InventoryItem;
            const item = await InventoryItem.findById(req.body.inventoryItem).select('lab');
            if (!item) {
                throw new errorHandler_1.AppError('Inventory item not found', 404);
            }
            if (item.lab.toString() !== req.body.sourceLab) {
                throw new errorHandler_1.AppError('Selected item does not belong to the source lab', 400);
            }
            const loan = await loan_service_1.loanService.createLoan({
                ...req.body,
                requestedBy: req.user.id,
            });
            res.status(201).json({
                success: true,
                message: 'Loan request created successfully',
                data: { loan },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get all loans
    async getAllLoans(req, res, next) {
        try {
            const user = req.user;
            let { sourceLab, destinationLab, status, requestedBy, inventoryItem } = req.query;
            let departmentFilter;
            // Chief Instructor, General Head, and Craft Instructor can only see their department's loans
            if (user &&
                (user.role === 'chief_instructor' ||
                    user.role === 'general_head' ||
                    user.role === 'craft_instructor')) {
                const User = (await Promise.resolve().then(() => __importStar(require('../user/user.model')))).User;
                const fullUser = await User.findById(user.id).select('department');
                if (fullUser && fullUser.department) {
                    departmentFilter = fullUser.department.toString();
                }
            }
            const loans = await loan_service_1.loanService.getAllLoans({
                sourceLab,
                destinationLab,
                status,
                requestedBy,
                inventoryItem,
                department: departmentFilter,
            });
            res.status(200).json({
                success: true,
                data: { loans, total: loans.length },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get loan by ID
    async getLoanById(req, res, next) {
        try {
            const loan = await loan_service_1.loanService.getLoanById(req.params.id);
            if (!loan) {
                res.status(404).json({
                    success: false,
                    message: 'Loan not found',
                });
                return;
            }
            res.status(200).json({
                success: true,
                data: { loan },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Approve loan
    async approveLoan(req, res, next) {
        try {
            const loan = await loan_service_1.loanService.approveLoan(req.params.id, req.user.id);
            res.status(200).json({
                success: true,
                message: 'Loan approved successfully',
                data: { loan },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Reject loan
    async rejectLoan(req, res, next) {
        try {
            const loan = await loan_service_1.loanService.rejectLoan(req.params.id);
            res.status(200).json({
                success: true,
                message: 'Loan rejected successfully',
                data: { loan },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Return loan
    async returnLoan(req, res, next) {
        try {
            const loan = await loan_service_1.loanService.returnLoan(req.params.id, req.body);
            res.status(200).json({
                success: true,
                message: 'Loan returned successfully',
                data: { loan },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get loans by lab
    async getLoansByLab(req, res, next) {
        try {
            const loans = await loan_service_1.loanService.getLoansByLab(req.params.labId);
            res.status(200).json({
                success: true,
                data: { loans, total: loans.length },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get my active loans
    async getMyActiveLoans(req, res, next) {
        try {
            const loans = await loan_service_1.loanService.getActiveLoansByUser(req.user.id);
            res.status(200).json({
                success: true,
                data: { loans, total: loans.length },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get my loan history (all loans)
    async getMyLoanHistory(req, res, next) {
        try {
            const loans = await loan_service_1.loanService.getAllLoansByUser(req.user.id);
            res.status(200).json({
                success: true,
                data: { loans, total: loans.length },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get statistics
    async getStatistics(req, res, next) {
        try {
            const { lab } = req.query;
            const statistics = await loan_service_1.loanService.getStatistics(lab);
            res.status(200).json({
                success: true,
                data: { statistics },
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.LoanController = LoanController;
exports.loanController = new LoanController();
//# sourceMappingURL=loan.controller.js.map