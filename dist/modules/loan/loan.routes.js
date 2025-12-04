"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const loan_controller_1 = require("./loan.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const permission_middleware_1 = require("../../middlewares/permission.middleware");
const permissions_1 = require("../../types/permissions");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_middleware_1.authenticate);
// Create loan request
router.post('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.REQUEST_LOAN), loan_controller_1.loanController.createLoan.bind(loan_controller_1.loanController));
// Get all loans
router.get('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_LOANS), loan_controller_1.loanController.getAllLoans.bind(loan_controller_1.loanController));
// Get my active loans
router.get('/my-active', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_OWN_LOANS), loan_controller_1.loanController.getMyActiveLoans.bind(loan_controller_1.loanController));
// Get my loan history (all loans)
router.get('/my-history', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_OWN_LOANS), loan_controller_1.loanController.getMyLoanHistory.bind(loan_controller_1.loanController));
// Get statistics
router.get('/statistics', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_LOANS), loan_controller_1.loanController.getStatistics.bind(loan_controller_1.loanController));
// Get loans by lab
router.get('/lab/:labId', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_LOANS), loan_controller_1.loanController.getLoansByLab.bind(loan_controller_1.loanController));
// Get loan by ID
router.get('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_LOANS), loan_controller_1.loanController.getLoanById.bind(loan_controller_1.loanController));
// Approve loan
router.post('/:id/approve', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.APPROVE_LOAN), loan_controller_1.loanController.approveLoan.bind(loan_controller_1.loanController));
// Reject loan
router.post('/:id/reject', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.APPROVE_LOAN), loan_controller_1.loanController.rejectLoan.bind(loan_controller_1.loanController));
// Return loan
router.post('/:id/return', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.RETURN_LOAN), loan_controller_1.loanController.returnLoan.bind(loan_controller_1.loanController));
exports.default = router;
//# sourceMappingURL=loan.routes.js.map