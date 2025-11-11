import { Router } from 'express';
import { UserController } from './user.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { UserRole } from './user.model';

const router = Router();
const userController = new UserController();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Private (Super Admin, Principal, General Shakha)
 */
router.get(
  '/',
  authorize(UserRole.SUPER_ADMIN, UserRole.PRINCIPAL, UserRole.GENERAL_SHAKHA),
  (req, res, next) => userController.getAllUsers(req, res, next)
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private (Super Admin, Principal, General Shakha, Chief Instructor)
 */
router.get(
  '/:id',
  authorize(
    UserRole.SUPER_ADMIN,
    UserRole.PRINCIPAL,
    UserRole.GENERAL_SHAKHA,
    UserRole.CHIEF_INSTRUCTOR
  ),
  (req, res, next) => userController.getUserById(req, res, next)
);

/**
 * @route   POST /api/users
 * @desc    Create new user
 * @access  Private (Super Admin, General Shakha)
 */
router.post(
  '/',
  authorize(UserRole.SUPER_ADMIN, UserRole.GENERAL_SHAKHA),
  (req, res, next) => userController.createUser(req, res, next)
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private (Super Admin, General Shakha)
 */
router.put(
  '/:id',
  authorize(UserRole.SUPER_ADMIN, UserRole.GENERAL_SHAKHA),
  (req, res, next) => userController.updateUser(req, res, next)
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Private (Super Admin, General Shakha)
 */
router.delete(
  '/:id',
  authorize(UserRole.SUPER_ADMIN, UserRole.GENERAL_SHAKHA),
  (req, res, next) => userController.deleteUser(req, res, next)
);

/**
 * @route   PUT /api/users/:id/vacation-balance
 * @desc    Update vacation balance (extend days)
 * @access  Private (Principal only)
 */
router.put(
  '/:id/vacation-balance',
  authorize(UserRole.PRINCIPAL),
  (req, res, next) => userController.updateLeaveBalance(req, res, next)
);

/**
 * @route   POST /api/users/verify-gmail/send-code
 * @desc    Send Gmail verification code
 * @access  Private (Super Admin, General Shakha)
 */
router.post(
  '/verify-gmail/send-code',
  authorize(UserRole.SUPER_ADMIN, UserRole.GENERAL_SHAKHA),
  (req, res, next) => userController.sendGmailVerificationCode(req, res, next)
);

/**
 * @route   POST /api/users/verify-gmail/verify-code
 * @desc    Verify Gmail code
 * @access  Private (Super Admin, General Shakha)
 */
router.post(
  '/verify-gmail/verify-code',
  authorize(UserRole.SUPER_ADMIN, UserRole.GENERAL_SHAKHA),
  (req, res, next) => userController.verifyGmailCode(req, res, next)
);

export default router;
