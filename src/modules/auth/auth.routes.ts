import { Router, Request, Response, NextFunction } from 'express';
import { AuthController } from './auth.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import {
  loginValidation,
  registerValidation,
  changePasswordValidation,
} from '../../middlewares/validator';

const router = Router();
const authController = new AuthController();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public (but should be controlled by super admin in production)
 */
router.post(
  '/register',
  registerValidation,
  (req: Request, res: Response, next: NextFunction) =>
    authController.register(req, res, next)
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post(
  '/login',
  loginValidation,
  (req: Request, res: Response, next: NextFunction) =>
    authController.login(req, res, next)
);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
router.post(
  '/refresh-token',
  (req: Request, res: Response, next: NextFunction) =>
    authController.refreshToken(req, res, next)
);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Send password reset email
 * @access  Public
 */
router.post(
  '/forgot-password',
  (req: Request, res: Response, next: NextFunction) =>
    authController.forgotPassword(req, res, next)
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
router.post(
  '/reset-password',
  (req: Request, res: Response, next: NextFunction) =>
    authController.resetPassword(req, res, next)
);

/**
 * @route   POST /api/auth/change-password
 * @desc    Change password
 * @access  Private
 */
router.post(
  '/change-password',
  authenticate,
  changePasswordValidation,
  (req: Request, res: Response, next: NextFunction) =>
    authController.changePassword(req, res, next)
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post(
  '/logout',
  authenticate,
  (req: Request, res: Response, next: NextFunction) =>
    authController.logout(req, res, next)
);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get(
  '/me',
  authenticate,
  (req: Request, res: Response, next: NextFunction) =>
    authController.getMe(req, res, next)
);

/**
 * @route   POST /api/auth/verify-email
 * @desc    Verify email with token
 * @access  Public
 */
router.post(
  '/verify-email',
  (req: Request, res: Response, next: NextFunction) =>
    authController.verifyEmail(req, res, next)
);

/**
 * @route   POST /api/auth/resend-verification
 * @desc    Resend email verification
 * @access  Private
 */
router.post(
  '/resend-verification',
  authenticate,
  (req: Request, res: Response, next: NextFunction) =>
    authController.resendVerification(req, res, next)
);

export default router;
