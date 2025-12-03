"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loanController = exports.LoanController = void 0;
const loan_service_1 = require("./loan.service");
class LoanController {
    // Create loan request
    async createLoan(req, res, next) {
        try {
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
            const { lab, status, requestedBy, inventoryItem } = req.query;
            const loans = await loan_service_1.loanService.getAllLoans({
                lab,
                status,
                requestedBy,
                inventoryItem,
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