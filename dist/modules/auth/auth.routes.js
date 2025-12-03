"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("./auth.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const validator_1 = require("../../middlewares/validator");
const router = (0, express_1.Router)();
const authController = new auth_controller_1.AuthController();
/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public (but should be controlled by super admin in production)
 */
router.post('/register', validator_1.registerValidation, (req, res, next) => authController.register(req, res, next));
/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', validator_1.loginValidation, (req, res, next) => authController.login(req, res, next));
/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh-token', (req, res, next) => authController.refreshToken(req, res, next));
/**
 * @route   POST /api/auth/forgot-password
 * @desc    Send password reset email
 * @access  Public
 */
router.post('/forgot-password', (req, res, next) => authController.forgotPassword(req, res, next));
/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
router.post('/reset-password', (req, res, next) => authController.resetPassword(req, res, next));
/**
 * @route   POST /api/auth/change-password
 * @desc    Change password
 * @access  Private
 */
router.post('/change-password', auth_middleware_1.authenticate, validator_1.changePasswordValidation, (req, res, next) => authController.changePassword(req, res, next));
/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', auth_middleware_1.authenticate, (req, res, next) => authController.logout(req, res, next));
/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', auth_middleware_1.authenticate, (req, res, next) => authController.getMe(req, res, next));
/**
 * @route   POST /api/auth/verify-email
 * @desc    Verify email with token
 * @access  Public
 */
router.post('/verify-email', (req, res, next) => authController.verifyEmail(req, res, next));
/**
 * @route   POST /api/auth/resend-verification
 * @desc    Resend email verification
 * @access  Private
 */
router.post('/resend-verification', auth_middleware_1.authenticate, (req, res, next) => authController.resendVerification(req, res, next));
exports.default = router;
//# sourceMappingURL=auth.routes.js.map