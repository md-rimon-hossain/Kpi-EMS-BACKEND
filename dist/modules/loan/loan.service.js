"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loanService = exports.LoanService = void 0;
const loan_model_1 = require("./loan.model");
const inventory_service_1 = require("../inventory/inventory.service");
const lab_model_1 = require("../lab/lab.model");
const user_model_1 = require("../user/user.model");
const mongoose_1 = __importDefault(require("mongoose"));
class LoanService {
    // Generate loan code
    async generateLoanCode() {
        const count = await loan_model_1.Loan.countDocuments();
        return `LOAN-${String(count + 1).padStart(6, '0')}`;
    }
    // Create loan request
    async createLoan(loanData) {
        // Check if item has enough quantity
        const item = await inventory_service_1.inventoryService.getItemById(loanData.inventoryItem);
        if (!item) {
            throw new Error('Inventory item not found');
        }
        if (item.availableQuantity < (loanData.quantity || 0)) {
            throw new Error(`Insufficient quantity. Available: ${item.availableQuantity}`);
        }
        // Get the requesting user
        const requestingUser = await user_model_1.User.findById(loanData.requestedBy);
        if (!requestingUser) {
            throw new Error('Requesting user not found');
        }
        // Check if user is lab incharge of the source lab
        const sourceLab = await lab_model_1.Lab.findById(loanData.sourceLab);
        const isLabIncharge = sourceLab?.labIncharge?.toString() === loanData.requestedBy?.toString();
        // Check if user is Chief Instructor or General Head
        const isChiefOrGeneral = requestingUser.role === user_model_1.UserRole.CHIEF_INSTRUCTOR ||
            requestingUser.role === user_model_1.UserRole.GENERAL_HEAD;
        // Auto-approve if user is lab incharge or chief instructor/general head
        const shouldAutoApprove = isLabIncharge || isChiefOrGeneral;
        const loanCode = await this.generateLoanCode();
        const loanPayload = {
            ...loanData,
            loanCode,
            status: shouldAutoApprove ? loan_model_1.LoanStatus.ACTIVE : loan_model_1.LoanStatus.PENDING,
        };
        // If auto-approved, set approvedBy to the requester
        if (shouldAutoApprove) {
            loanPayload.approvedBy = loanData.requestedBy;
        }
        const loan = await loan_model_1.Loan.create(loanPayload);
        // If auto-approved, update inventory quantities immediately
        if (shouldAutoApprove) {
            await inventory_service_1.inventoryService.updateAvailableQuantity(loanData.inventoryItem, -(loanData.quantity || 0));
        }
        return loan.populate([
            {
                path: 'inventoryItem',
                select: 'name serialNumber lab',
                populate: { path: 'lab', select: 'name labCode' },
            },
            {
                path: 'sourceLab',
                select: 'name labCode department',
                populate: { path: 'department', select: 'name code' },
            },
            {
                path: 'destinationLab',
                select: 'name labCode department',
                populate: { path: 'department', select: 'name code' },
            },
            { path: 'requestedBy', select: 'name email role' },
        ]);
    }
    // Get all loans
    async getAllLoans(filters) {
        const query = { isActive: true };
        if (filters?.sourceLab) {
            query.sourceLab = filters.sourceLab;
        }
        if (filters?.destinationLab) {
            query.destinationLab = filters.destinationLab;
        }
        if (filters?.status) {
            query.status = filters.status;
        }
        if (filters?.requestedBy) {
            query.requestedBy = filters.requestedBy;
        }
        if (filters?.inventoryItem) {
            query.inventoryItem = filters.inventoryItem;
        }
        let loans = await loan_model_1.Loan.find(query)
            .populate([
            {
                path: 'inventoryItem',
                select: 'name serialNumber lab department',
                populate: [
                    { path: 'lab', select: 'name labCode' },
                    { path: 'department', select: 'name code' },
                ],
            },
            {
                path: 'sourceLab',
                select: 'name labCode department',
                populate: { path: 'department', select: 'name code' },
            },
            {
                path: 'destinationLab',
                select: 'name labCode department',
                populate: { path: 'department', select: 'name code' },
            },
            { path: 'requestedBy', select: 'name email role' },
            { path: 'approvedBy', select: 'name email' },
        ])
            .sort({ createdAt: -1 });
        // Filter by department if specified (for Chief Instructor/General Head)
        if (filters?.department) {
            loans = loans.filter((loan) => {
                const sourceLabDept = loan.sourceLab?.department?._id?.toString() ||
                    loan.sourceLab?.department?.toString();
                const destLabDept = loan.destinationLab?.department?._id?.toString() ||
                    loan.destinationLab?.department?.toString();
                return (sourceLabDept === filters.department ||
                    destLabDept === filters.department);
            });
        }
        return loans;
    }
    // Get loan by ID
    async getLoanById(id) {
        return loan_model_1.Loan.findOne({ _id: id, isActive: true }).populate([
            {
                path: 'inventoryItem',
                select: 'name serialNumber lab department',
                populate: [
                    { path: 'lab', select: 'name labCode' },
                    { path: 'department', select: 'name code' },
                ],
            },
            {
                path: 'sourceLab',
                select: 'name labCode location department',
                populate: { path: 'department', select: 'name code' },
            },
            {
                path: 'destinationLab',
                select: 'name labCode location department',
                populate: { path: 'department', select: 'name code' },
            },
            { path: 'requestedBy', select: 'name email role phone' },
            { path: 'approvedBy', select: 'name email role' },
        ]);
    }
    // Approve loan
    async approveLoan(loanId, approvedBy) {
        const loan = await loan_model_1.Loan.findById(loanId);
        if (!loan) {
            throw new Error('Loan not found');
        }
        if (loan.status !== loan_model_1.LoanStatus.PENDING) {
            throw new Error('Only pending loans can be approved');
        }
        // Update inventory available quantity
        await inventory_service_1.inventoryService.updateAvailableQuantity(loan.inventoryItem.toString(), -loan.quantity);
        loan.status = loan_model_1.LoanStatus.ACTIVE;
        loan.approvedBy = new mongoose_1.default.Types.ObjectId(approvedBy);
        await loan.save();
        return loan.populate([
            {
                path: 'inventoryItem',
                select: 'name serialNumber',
            },
            { path: 'sourceLab', select: 'name labCode' },
            { path: 'destinationLab', select: 'name labCode' },
            { path: 'requestedBy', select: 'name email' },
            { path: 'approvedBy', select: 'name email' },
        ]);
    }
    // Reject loan
    async rejectLoan(loanId) {
        const loan = await loan_model_1.Loan.findById(loanId);
        if (!loan) {
            throw new Error('Loan not found');
        }
        if (loan.status !== loan_model_1.LoanStatus.PENDING) {
            throw new Error('Only pending loans can be rejected');
        }
        loan.status = loan_model_1.LoanStatus.REJECTED;
        await loan.save();
        return loan.populate([
            { path: 'inventoryItem', select: 'name serialNumber' },
            { path: 'sourceLab', select: 'name labCode' },
            { path: 'destinationLab', select: 'name labCode' },
            { path: 'requestedBy', select: 'name email' },
        ]);
    }
    // Return loan
    async returnLoan(loanId, returnData) {
        const loan = await loan_model_1.Loan.findById(loanId);
        if (!loan) {
            throw new Error('Loan not found');
        }
        console.log('=== RETURN LOAN DEBUG ===');
        console.log('Loan Status:', loan.status);
        console.log('LoanStatus.APPROVED:', loan_model_1.LoanStatus.APPROVED);
        console.log('LoanStatus.ACTIVE:', loan_model_1.LoanStatus.ACTIVE);
        console.log('LoanStatus.OVERDUE:', loan_model_1.LoanStatus.OVERDUE);
        if (loan.status !== loan_model_1.LoanStatus.APPROVED &&
            loan.status !== loan_model_1.LoanStatus.ACTIVE &&
            loan.status !== loan_model_1.LoanStatus.OVERDUE) {
            throw new Error(`Cannot return loan with status "${loan.status}". Only approved, active, or overdue loans can be returned`);
        }
        // Update inventory available quantity
        await inventory_service_1.inventoryService.updateAvailableQuantity(loan.inventoryItem.toString(), loan.quantity);
        loan.status = loan_model_1.LoanStatus.RETURNED;
        loan.actualReturnDate = returnData.actualReturnDate || new Date();
        loan.returnNotes = returnData.returnNotes;
        loan.returnCondition = returnData.returnCondition;
        await loan.save();
        return loan.populate([
            { path: 'inventoryItem', select: 'name itemName serialNumber' },
            { path: 'sourceLab', select: 'name labCode' },
            { path: 'destinationLab', select: 'name labCode' },
            { path: 'requestedBy', select: 'name email' },
            { path: 'approvedBy', select: 'name email' },
        ]);
    }
    // Check and update overdue loans
    async checkOverdueLoans() {
        const now = new Date();
        await loan_model_1.Loan.updateMany({
            status: loan_model_1.LoanStatus.ACTIVE,
            expectedReturnDate: { $lt: now },
        }, {
            status: loan_model_1.LoanStatus.OVERDUE,
        });
    }
    // Get loans by lab
    async getLoansByLab(labId) {
        return loan_model_1.Loan.find({ lab: labId, isActive: true })
            .populate([
            { path: 'inventoryItem', select: 'name serialNumber' },
            { path: 'requestedBy', select: 'name email' },
            { path: 'approvedBy', select: 'name email' },
        ])
            .sort({ createdAt: -1 });
    }
    // Get active loans by user
    async getActiveLoansByUser(userId) {
        return loan_model_1.Loan.find({
            requestedBy: userId,
            status: {
                $in: [
                    loan_model_1.LoanStatus.PENDING,
                    loan_model_1.LoanStatus.APPROVED,
                    loan_model_1.LoanStatus.ACTIVE,
                    loan_model_1.LoanStatus.OVERDUE,
                ],
            },
            isActive: true,
        })
            .populate([
            { path: 'inventoryItem', select: 'name serialNumber' },
            {
                path: 'sourceLab',
                select: 'name labCode department',
                populate: { path: 'department', select: 'name code' },
            },
            {
                path: 'destinationLab',
                select: 'name labCode department',
                populate: { path: 'department', select: 'name code' },
            },
        ])
            .sort({ expectedReturnDate: 1 });
    }
    // Get all loans by user (including returned/rejected)
    async getAllLoansByUser(userId) {
        return loan_model_1.Loan.find({
            requestedBy: userId,
            isActive: true,
        })
            .populate([
            { path: 'inventoryItem', select: 'name serialNumber' },
            {
                path: 'sourceLab',
                select: 'name labCode department',
                populate: { path: 'department', select: 'name code' },
            },
            {
                path: 'destinationLab',
                select: 'name labCode department',
                populate: { path: 'department', select: 'name code' },
            },
            { path: 'requestedBy', select: 'name email' },
            { path: 'approvedBy', select: 'name email' },
        ])
            .sort({ createdAt: -1 });
    }
    // Get loan statistics
    async getStatistics(labId) {
        const query = { isActive: true };
        if (labId) {
            query.lab = labId;
        }
        const [totalLoans, pendingLoans, activeLoans, returnedLoans, overdueLoans] = await Promise.all([
            loan_model_1.Loan.countDocuments(query),
            loan_model_1.Loan.countDocuments({ ...query, status: loan_model_1.LoanStatus.PENDING }),
            loan_model_1.Loan.countDocuments({ ...query, status: loan_model_1.LoanStatus.ACTIVE }),
            loan_model_1.Loan.countDocuments({ ...query, status: loan_model_1.LoanStatus.RETURNED }),
            loan_model_1.Loan.countDocuments({ ...query, status: loan_model_1.LoanStatus.OVERDUE }),
        ]);
        return {
            totalLoans,
            pendingLoans,
            activeLoans,
            returnedLoans,
            overdueLoans,
        };
    }
}
exports.LoanService = LoanService;
exports.loanService = new LoanService();
//# sourceMappingURL=loan.service.js.map