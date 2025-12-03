"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loanService = exports.LoanService = void 0;
const loan_model_1 = require("./loan.model");
const inventory_service_1 = require("../inventory/inventory.service");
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
        const loanCode = await this.generateLoanCode();
        const loan = await loan_model_1.Loan.create({
            ...loanData,
            loanCode,
            status: loan_model_1.LoanStatus.PENDING,
        });
        return loan.populate([
            { path: 'inventoryItem', select: 'name serialNumber' },
            { path: 'lab', select: 'name labCode' },
            { path: 'requestedBy', select: 'name email role' },
        ]);
    }
    // Get all loans
    async getAllLoans(filters) {
        const query = { isActive: true };
        if (filters?.lab) {
            query.lab = filters.lab;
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
                select: 'name serialNumber department',
                populate: { path: 'department', select: 'name code' },
            },
            { path: 'lab', select: 'name labCode department' },
            { path: 'requestedBy', select: 'name email role' },
            { path: 'approvedBy', select: 'name email' },
        ])
            .sort({ createdAt: -1 });
        // Filter by department if specified (for Chief Instructor/General Head)
        if (filters?.department) {
            loans = loans.filter((loan) => {
                const labDept = loan.lab?.department?.toString();
                const inventoryDept = loan.inventoryItem?.department?._id?.toString();
                return (labDept === filters.department || inventoryDept === filters.department);
            });
        }
        return loans;
    }
    // Get loan by ID
    async getLoanById(id) {
        return loan_model_1.Loan.findOne({ _id: id, isActive: true }).populate([
            {
                path: 'inventoryItem',
                select: 'name serialNumber department',
                populate: { path: 'department', select: 'name code' },
            },
            { path: 'lab', select: 'name labCode location department' },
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
            { path: 'lab', select: 'name labCode' },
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
            { path: 'lab', select: 'name labCode' },
            { path: 'requestedBy', select: 'name email' },
        ]);
    }
    // Return loan
    async returnLoan(loanId, returnData) {
        const loan = await loan_model_1.Loan.findById(loanId);
        if (!loan) {
            throw new Error('Loan not found');
        }
        if (loan.status !== loan_model_1.LoanStatus.ACTIVE) {
            throw new Error('Only active loans can be returned');
        }
        // Update inventory available quantity
        await inventory_service_1.inventoryService.updateAvailableQuantity(loan.inventoryItem.toString(), loan.quantity);
        loan.status = loan_model_1.LoanStatus.RETURNED;
        loan.actualReturnDate = returnData.actualReturnDate || new Date();
        loan.returnNotes = returnData.returnNotes;
        loan.returnCondition = returnData.returnCondition;
        await loan.save();
        return loan.populate([
            { path: 'inventoryItem', select: 'name serialNumber' },
            { path: 'lab', select: 'name labCode' },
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
                path: 'lab',
                select: 'name labCode department',
                populate: { path: 'department', select: 'name code' },
            },
        ])
            .sort({ expectedReturnDate: 1 });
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