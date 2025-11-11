import { Router } from 'express';
import { VacationController } from './vacation.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { UserRole } from '../user/user.model';

const router = Router();
const vacationController = new VacationController();

router.use(authenticate);

// Apply for vacation (all authenticated users)
router.post('/', (req, res, next) =>
  vacationController.applyVacation(req, res, next)
);

// Get my vacations
router.get('/my-vacations', (req, res, next) =>
  vacationController.getMyVacations(req, res, next)
);

// Get pending vacations for chief instructor
router.get(
  '/pending/chief',
  authorize(UserRole.CHIEF_INSTRUCTOR),
  (req, res, next) => vacationController.getPendingForChief(req, res, next)
);

// Get pending vacations for principal
router.get(
  '/pending/principal',
  authorize(UserRole.PRINCIPAL),
  (req, res, next) => vacationController.getPendingForPrincipal(req, res, next)
);

// Get all vacations (admin only)
router.get(
  '/',
  authorize(UserRole.SUPER_ADMIN, UserRole.PRINCIPAL, UserRole.GENERAL_SHAKHA),
  (req, res, next) => vacationController.getAllVacations(req, res, next)
);

// Get vacations by department
router.get(
  '/department/:departmentId',
  authorize(
    UserRole.SUPER_ADMIN,
    UserRole.PRINCIPAL,
    UserRole.GENERAL_SHAKHA,
    UserRole.CHIEF_INSTRUCTOR
  ),
  (req, res, next) =>
    vacationController.getVacationsByDepartment(req, res, next)
);

// Review vacation by chief instructor
router.put(
  '/:id/review/chief',
  authorize(UserRole.CHIEF_INSTRUCTOR),
  (req, res, next) => vacationController.reviewByChief(req, res, next)
);

// Review vacation by principal
router.put(
  '/:id/review/principal',
  authorize(UserRole.PRINCIPAL),
  (req, res, next) => vacationController.reviewByPrincipal(req, res, next)
);

// Get vacation summary
router.get('/summary/me', (req, res, next) =>
  vacationController.getVacationSummary(req, res, next)
);

// Get vacation summary for specific user (admins only)
router.get(
  '/summary/:userId',
  authorize(UserRole.SUPER_ADMIN, UserRole.PRINCIPAL, UserRole.GENERAL_SHAKHA),
  (req, res, next) => vacationController.getVacationSummary(req, res, next)
);

// Check reward eligibility
router.post('/rewards/check', (req, res, next) =>
  vacationController.checkRewardEligibility(req, res, next)
);

// Check reward eligibility for specific user (admins only)
router.post(
  '/rewards/check/:userId',
  authorize(UserRole.SUPER_ADMIN, UserRole.PRINCIPAL),
  (req, res, next) => vacationController.checkRewardEligibility(req, res, next)
);

// Get vacation statistics (admins only)
router.get(
  '/stats/overview',
  authorize(UserRole.SUPER_ADMIN, UserRole.PRINCIPAL, UserRole.GENERAL_SHAKHA),
  (req, res, next) => vacationController.getStatistics(req, res, next)
);

// Download PDF approval letter
router.get('/:id/pdf', (req, res, next) =>
  vacationController.downloadPDF(req, res, next)
);

// Get vacation by ID
router.get('/:id', (req, res, next) =>
  vacationController.getVacationById(req, res, next)
);

export default router;
