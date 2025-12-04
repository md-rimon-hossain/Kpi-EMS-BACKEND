import { Router } from 'express';
import { loanController } from './loan.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requirePermission } from '../../middlewares/permission.middleware';
import { Permission } from '../../types/permissions';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Create loan request
router.post(
  '/',
  requirePermission(Permission.REQUEST_LOAN),
  loanController.createLoan.bind(loanController)
);

// Get all loans
router.get(
  '/',
  requirePermission(Permission.VIEW_LOANS),
  loanController.getAllLoans.bind(loanController)
);

// Get my active loans
router.get(
  '/my-active',
  requirePermission(Permission.VIEW_OWN_LOANS),
  loanController.getMyActiveLoans.bind(loanController)
);

// Get my loan history (all loans)
router.get(
  '/my-history',
  requirePermission(Permission.VIEW_OWN_LOANS),
  loanController.getMyLoanHistory.bind(loanController)
);

// Get statistics
router.get(
  '/statistics',
  requirePermission(Permission.VIEW_LOANS),
  loanController.getStatistics.bind(loanController)
);

// Get loans by lab
router.get(
  '/lab/:labId',
  requirePermission(Permission.VIEW_LOANS),
  loanController.getLoansByLab.bind(loanController)
);

// Get loan by ID
router.get(
  '/:id',
  requirePermission(Permission.VIEW_LOANS),
  loanController.getLoanById.bind(loanController)
);

// Approve loan
router.post(
  '/:id/approve',
  requirePermission(Permission.APPROVE_LOAN),
  loanController.approveLoan.bind(loanController)
);

// Reject loan
router.post(
  '/:id/reject',
  requirePermission(Permission.APPROVE_LOAN),
  loanController.rejectLoan.bind(loanController)
);

// Return loan
router.post(
  '/:id/return',
  requirePermission(Permission.RETURN_LOAN),
  loanController.returnLoan.bind(loanController)
);

export default router;
