"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const vacation_controller_1 = require("./vacation.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const permission_middleware_1 = require("../../middlewares/permission.middleware");
const permissions_1 = require("../../types/permissions");
const router = (0, express_1.Router)();
const vacationController = new vacation_controller_1.VacationController();
router.use(auth_middleware_1.authenticate);
/**
 * @route   POST /api/vacations
 * @desc    Apply for vacation
 * @access  Private (Requires APPLY_VACATION permission)
 */
router.post('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.APPLY_VACATION), (req, res, next) => vacationController.applyVacation(req, res, next));
/**
 * @route   PUT /api/vacations/:id
 * @desc    Update vacation request (only for pending vacations before chief approval)
 * @access  Private (Owner only)
 */
router.put('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.APPLY_VACATION), (req, res, next) => vacationController.updateVacation(req, res, next));
/**
 * @route   GET /api/vacations/my-vacations
 * @desc    Get my vacations
 * @access  Private (Requires VIEW_OWN_VACATIONS permission)
 */
router.get('/my-vacations', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_OWN_VACATIONS), (req, res, next) => vacationController.getMyVacations(req, res, next));
/**
 * @route   GET /api/vacations/pending/chief
 * @desc    Get pending vacations for chief instructor
 * @access  Private (Requires APPROVE_AS_CHIEF permission)
 */
router.get('/pending/chief', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.APPROVE_AS_CHIEF), (req, res, next) => vacationController.getPendingForChief(req, res, next));
/**
 * @route   GET /api/vacations/pending/principal
 * @desc    Get pending vacations for principal
 * @access  Private (Requires APPROVE_AS_PRINCIPAL permission)
 */
router.get('/pending/principal', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.APPROVE_AS_PRINCIPAL), (req, res, next) => vacationController.getPendingForPrincipal(req, res, next));
/**
 * @route   GET /api/vacations
 * @desc    Get all vacations
 * @access  Private (Requires VIEW_ALL_VACATIONS permission)
 */
router.get('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_ALL_VACATIONS), (req, res, next) => vacationController.getAllVacations(req, res, next));
/**
 * @route   GET /api/vacations/department/:departmentId
 * @desc    Get vacations by department
 * @access  Private (Requires VIEW_DEPARTMENT_VACATIONS or VIEW_ALL_VACATIONS)
 */
router.get('/department/:departmentId', (0, permission_middleware_1.requireAnyPermission)([
    permissions_1.Permission.VIEW_DEPARTMENT_VACATIONS,
    permissions_1.Permission.VIEW_ALL_VACATIONS,
]), (req, res, next) => vacationController.getVacationsByDepartment(req, res, next));
/**
 * @route   PUT /api/vacations/:id/review/chief
 * @desc    Review vacation by chief instructor
 * @access  Private (Requires APPROVE_AS_CHIEF permission)
 */
router.put('/:id/review/chief', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.APPROVE_AS_CHIEF), (req, res, next) => vacationController.reviewByChief(req, res, next));
/**
 * @route   PUT /api/vacations/:id/review/principal
 * @desc    Review vacation by principal
 * @access  Private (Requires APPROVE_AS_PRINCIPAL permission)
 */
router.put('/:id/review/principal', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.APPROVE_AS_PRINCIPAL), (req, res, next) => vacationController.reviewByPrincipal(req, res, next));
/**
 * @route   PUT /api/vacations/:id/dates
 * @desc    Update vacation dates (Chief Instructor or Principal)
 * @access  Private (Requires APPROVE_AS_CHIEF or APPROVE_AS_PRINCIPAL permission)
 */
router.put('/:id/dates', (0, permission_middleware_1.requireAnyPermission)([
    permissions_1.Permission.APPROVE_AS_CHIEF,
    permissions_1.Permission.APPROVE_AS_PRINCIPAL,
]), (req, res, next) => vacationController.updateVacationDates(req, res, next));
/**
 * @route   GET /api/vacations/summary/me
 * @desc    Get vacation summary for current user
 * @access  Private (Requires VIEW_OWN_VACATIONS permission)
 */
router.get('/summary/me', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_OWN_VACATIONS), (req, res, next) => vacationController.getVacationSummary(req, res, next));
/**
 * @route   GET /api/vacations/summary/:userId
 * @desc    Get vacation summary for specific user
 * @access  Private (Requires VIEW_ALL_VACATIONS permission)
 */
router.get('/summary/:userId', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_ALL_VACATIONS), (req, res, next) => vacationController.getVacationSummary(req, res, next));
/**
 * @route   POST /api/vacations/rewards/check
 * @desc    Check reward eligibility for current user
 * @access  Private (Requires VIEW_OWN_VACATIONS permission)
 */
router.post('/rewards/check', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_OWN_VACATIONS), (req, res, next) => vacationController.checkRewardEligibility(req, res, next));
/**
 * @route   POST /api/vacations/rewards/check/:userId
 * @desc    Check reward eligibility for specific user
 * @access  Private (Requires VIEW_ALL_VACATIONS permission)
 */
router.post('/rewards/check/:userId', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_ALL_VACATIONS), (req, res, next) => vacationController.checkRewardEligibility(req, res, next));
/**
 * @route   GET /api/vacations/stats/overview
 * @desc    Get vacation statistics
 * @access  Private (Requires VIEW_STATISTICS permission)
 */
router.get('/stats/overview', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_STATISTICS), (req, res, next) => vacationController.getStatistics(req, res, next));
/**
 * @route   GET /api/vacations/:id/pdf
 * @desc    Download PDF approval letter
 * @access  Private (Requires DOWNLOAD_VACATION_PDF permission)
 */
router.get('/:id/pdf', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.DOWNLOAD_VACATION_PDF), (req, res, next) => vacationController.downloadPDF(req, res, next));
/**
 * @route   GET /api/vacations/:id
 * @desc    Get vacation by ID
 * @access  Private (Owner or VIEW_ALL_VACATIONS permission - checked in controller)
 */
router.get('/:id', (req, res, next) => vacationController.getVacationById(req, res, next));
exports.default = router;
//# sourceMappingURL=vacation.routes.js.map