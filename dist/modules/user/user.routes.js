"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("./user.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const permission_middleware_1 = require("../../middlewares/permission.middleware");
const permissions_1 = require("../../types/permissions");
const user_model_1 = require("./user.model");
const upload_middleware_1 = require("../../middlewares/upload.middleware");
const router = (0, express_1.Router)();
const userController = new user_controller_1.UserController();
// All routes require authentication
router.use(auth_middleware_1.authenticate);
/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Private (Requires VIEW_ALL_USERS permission)
 */
router.get('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_ALL_USERS), (req, res, next) => userController.getAllUsers(req, res, next));
/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private (Owner or VIEW_OTHERS_PROFILE permission)
 */
router.get('/:id', (0, permission_middleware_1.requireOwnerOrPermission)(permissions_1.Permission.VIEW_OTHERS_PROFILE), (req, res, next) => userController.getUserById(req, res, next));
/**
 * @route   POST /api/users
 * @desc    Create new user (with profile image upload)
 * @access  Private (Requires CREATE_USER permission)
 */
router.post('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.CREATE_USER), upload_middleware_1.upload.single('profileImage'), (req, res, next) => userController.createUser(req, res, next));
/**
 * @route   PUT /api/users/:id
 * @desc    Update user (with profile image upload)
 * @access  Private (Requires EDIT_USER permission)
 */
router.put('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.EDIT_USER), upload_middleware_1.upload.single('profileImage'), (req, res, next) => userController.updateUser(req, res, next));
/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Private (Requires DELETE_USER permission - Super Admin only)
 */
router.delete('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.DELETE_USER), (req, res, next) => userController.deleteUser(req, res, next));
/**
 * @route   PUT /api/users/:id/vacation-balance
 * @desc    Update vacation balance (extend days)
 * @access  Private (Principal only)
 */
router.put('/:id/vacation-balance', (0, auth_middleware_1.authorize)(user_model_1.UserRole.PRINCIPAL, user_model_1.UserRole.SUPER_ADMIN), (req, res, next) => userController.updateLeaveBalance(req, res, next));
/**
 * @route   POST /api/users/verify-gmail/send-code
 * @desc    Send Gmail verification code
 * @access  Private (Requires CREATE_USER permission)
 */
router.post('/verify-gmail/send-code', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.CREATE_USER), (req, res, next) => userController.sendGmailVerificationCode(req, res, next));
/**
 * @route   POST /api/users/verify-gmail/verify-code
 * @desc    Verify Gmail code
 * @access  Private (Requires CREATE_USER permission)
 */
router.post('/verify-gmail/verify-code', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.CREATE_USER), (req, res, next) => userController.verifyGmailCode(req, res, next));
exports.default = router;
//# sourceMappingURL=user.routes.js.map