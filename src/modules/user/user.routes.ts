import { Router } from 'express';
import { UserController } from './user.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import {
  requirePermission,
  requireOwnerOrPermission,
} from '../../middlewares/permission.middleware';
import { Permission } from '../../types/permissions';
import { UserRole } from './user.model';
import { upload } from '../../middlewares/upload.middleware';

const router = Router();
const userController = new UserController();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Private (Requires VIEW_ALL_USERS permission)
 */
router.get(
  '/',
  requirePermission(Permission.VIEW_ALL_USERS),
  (req, res, next) => userController.getAllUsers(req, res, next)
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private (Owner or VIEW_OTHERS_PROFILE permission)
 */
router.get(
  '/:id',
  requireOwnerOrPermission(Permission.VIEW_OTHERS_PROFILE),
  (req, res, next) => userController.getUserById(req, res, next)
);

/**
 * @route   POST /api/users
 * @desc    Create new user (with profile image upload)
 * @access  Private (Requires CREATE_USER permission)
 */
router.post(
  '/',
  requirePermission(Permission.CREATE_USER),
  upload.single('profileImage') as any,
  (req, res, next) => userController.createUser(req, res, next)
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user (with profile image upload)
 * @access  Private (Requires EDIT_USER permission)
 */
router.put(
  '/:id',
  requirePermission(Permission.EDIT_USER),
  upload.single('profileImage') as any,
  (req, res, next) => userController.updateUser(req, res, next)
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Private (Requires DELETE_USER permission - Super Admin only)
 */
router.delete(
  '/:id',
  requirePermission(Permission.DELETE_USER),
  (req, res, next) => userController.deleteUser(req, res, next)
);

/**
 * @route   PUT /api/users/:id/vacation-balance
 * @desc    Update vacation balance (extend days)
 * @access  Private (Principal only)
 */
router.put(
  '/:id/vacation-balance',
  authorize(UserRole.PRINCIPAL, UserRole.SUPER_ADMIN),
  (req, res, next) => userController.updateLeaveBalance(req, res, next)
);

/**
 * @route   POST /api/users/verify-gmail/send-code
 * @desc    Send Gmail verification code
 * @access  Private (Requires CREATE_USER permission)
 */
router.post(
  '/verify-gmail/send-code',
  requirePermission(Permission.CREATE_USER),
  (req, res, next) => userController.sendGmailVerificationCode(req, res, next)
);

/**
 * @route   POST /api/users/verify-gmail/verify-code
 * @desc    Verify Gmail code
 * @access  Private (Requires CREATE_USER permission)
 */
router.post(
  '/verify-gmail/verify-code',
  requirePermission(Permission.CREATE_USER),
  (req, res, next) => userController.verifyGmailCode(req, res, next)
);

export default router;
