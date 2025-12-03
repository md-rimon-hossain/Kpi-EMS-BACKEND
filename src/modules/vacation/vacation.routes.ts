import { Router } from 'express';
import { VacationController } from './vacation.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import {
  requirePermission,
  requireAnyPermission,
} from '../../middlewares/permission.middleware';
import { Permission } from '../../types/permissions';

const router = Router();
const vacationController = new VacationController();

router.use(authenticate);

/**
 * @route   POST /api/vacations
 * @desc    Apply for vacation
 * @access  Private (Requires APPLY_VACATION permission)
 */
router.post(
  '/',
  requirePermission(Permission.APPLY_VACATION),
  (req, res, next) => vacationController.applyVacation(req, res, next)
);

/**
 * @route   PUT /api/vacations/:id
 * @desc    Update vacation request (only for pending vacations before chief approval)
 * @access  Private (Owner only)
 */
router.put(
  '/:id',
  requirePermission(Permission.APPLY_VACATION),
  (req, res, next) => vacationController.updateVacation(req, res, next)
);

/**
 * @route   GET /api/vacations/my-vacations
 * @desc    Get my vacations
 * @access  Private (Requires VIEW_OWN_VACATIONS permission)
 */
router.get(
  '/my-vacations',
  requirePermission(Permission.VIEW_OWN_VACATIONS),
  (req, res, next) => vacationController.getMyVacations(req, res, next)
);

/**
 * @route   GET /api/vacations/pending/chief
 * @desc    Get pending vacations for chief instructor
 * @access  Private (Requires APPROVE_AS_CHIEF permission)
 */
router.get(
  '/pending/chief',
  requirePermission(Permission.APPROVE_AS_CHIEF),
  (req, res, next) => vacationController.getPendingForChief(req, res, next)
);

/**
 * @route   GET /api/vacations/pending/principal
 * @desc    Get pending vacations for principal
 * @access  Private (Requires APPROVE_AS_PRINCIPAL permission)
 */
router.get(
  '/pending/principal',
  requirePermission(Permission.APPROVE_AS_PRINCIPAL),
  (req, res, next) => vacationController.getPendingForPrincipal(req, res, next)
);

/**
 * @route   GET /api/vacations
 * @desc    Get all vacations
 * @access  Private (Requires VIEW_ALL_VACATIONS permission)
 */
router.get(
  '/',
  requirePermission(Permission.VIEW_ALL_VACATIONS),
  (req, res, next) => vacationController.getAllVacations(req, res, next)
);

/**
 * @route   GET /api/vacations/department/:departmentId
 * @desc    Get vacations by department
 * @access  Private (Requires VIEW_DEPARTMENT_VACATIONS or VIEW_ALL_VACATIONS)
 */
router.get(
  '/department/:departmentId',
  requireAnyPermission([
    Permission.VIEW_DEPARTMENT_VACATIONS,
    Permission.VIEW_ALL_VACATIONS,
  ]),
  (req, res, next) =>
    vacationController.getVacationsByDepartment(req, res, next)
);

/**
 * @route   PUT /api/vacations/:id/review/chief
 * @desc    Review vacation by chief instructor
 * @access  Private (Requires APPROVE_AS_CHIEF permission)
 */
router.put(
  '/:id/review/chief',
  requirePermission(Permission.APPROVE_AS_CHIEF),
  (req, res, next) => vacationController.reviewByChief(req, res, next)
);

/**
 * @route   PUT /api/vacations/:id/review/principal
 * @desc    Review vacation by principal
 * @access  Private (Requires APPROVE_AS_PRINCIPAL permission)
 */
router.put(
  '/:id/review/principal',
  requirePermission(Permission.APPROVE_AS_PRINCIPAL),
  (req, res, next) => vacationController.reviewByPrincipal(req, res, next)
);

/**
 * @route   PUT /api/vacations/:id/dates
 * @desc    Update vacation dates (Chief Instructor or Principal)
 * @access  Private (Requires APPROVE_AS_CHIEF or APPROVE_AS_PRINCIPAL permission)
 */
router.put(
  '/:id/dates',
  requireAnyPermission([
    Permission.APPROVE_AS_CHIEF,
    Permission.APPROVE_AS_PRINCIPAL,
  ]),
  (req, res, next) => vacationController.updateVacationDates(req, res, next)
);

/**
 * @route   GET /api/vacations/summary/me
 * @desc    Get vacation summary for current user
 * @access  Private (Requires VIEW_OWN_VACATIONS permission)
 */
router.get(
  '/summary/me',
  requirePermission(Permission.VIEW_OWN_VACATIONS),
  (req, res, next) => vacationController.getVacationSummary(req, res, next)
);

/**
 * @route   GET /api/vacations/summary/:userId
 * @desc    Get vacation summary for specific user
 * @access  Private (Requires VIEW_ALL_VACATIONS permission)
 */
router.get(
  '/summary/:userId',
  requirePermission(Permission.VIEW_ALL_VACATIONS),
  (req, res, next) => vacationController.getVacationSummary(req, res, next)
);

/**
 * @route   POST /api/vacations/rewards/check
 * @desc    Check reward eligibility for current user
 * @access  Private (Requires VIEW_OWN_VACATIONS permission)
 */
router.post(
  '/rewards/check',
  requirePermission(Permission.VIEW_OWN_VACATIONS),
  (req, res, next) => vacationController.checkRewardEligibility(req, res, next)
);

/**
 * @route   POST /api/vacations/rewards/check/:userId
 * @desc    Check reward eligibility for specific user
 * @access  Private (Requires VIEW_ALL_VACATIONS permission)
 */
router.post(
  '/rewards/check/:userId',
  requirePermission(Permission.VIEW_ALL_VACATIONS),
  (req, res, next) => vacationController.checkRewardEligibility(req, res, next)
);

/**
 * @route   GET /api/vacations/stats/overview
 * @desc    Get vacation statistics
 * @access  Private (Requires VIEW_STATISTICS permission)
 */
router.get(
  '/stats/overview',
  requirePermission(Permission.VIEW_STATISTICS),
  (req, res, next) => vacationController.getStatistics(req, res, next)
);

/**
 * @route   GET /api/vacations/:id/pdf
 * @desc    Download PDF approval letter
 * @access  Private (Requires DOWNLOAD_VACATION_PDF permission)
 */
router.get(
  '/:id/pdf',
  requirePermission(Permission.DOWNLOAD_VACATION_PDF),
  (req, res, next) => vacationController.downloadPDF(req, res, next)
);

/**
 * @route   GET /api/vacations/:id
 * @desc    Get vacation by ID
 * @access  Private (Owner or VIEW_ALL_VACATIONS permission - checked in controller)
 */
router.get('/:id', (req, res, next) =>
  vacationController.getVacationById(req, res, next)
);

export default router;
