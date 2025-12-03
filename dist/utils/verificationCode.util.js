"use strict";
// Temporary storage for Gmail verification codes
// In production, consider using Redis for distributed systems
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCodeTimeRemaining = exports.hasPendingCode = exports.verifyCode = exports.storeVerificationCode = exports.generateVerificationCode = void 0;
const verificationCodes = new Map();
// Generate a 6-digit verification code
const generateVerificationCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};
exports.generateVerificationCode = generateVerificationCode;
// Store verification code
const storeVerificationCode = (email, code) => {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 2 * 60 * 1000); // 2 minutes (reduced for development)
    verificationCodes.set(email.toLowerCase(), {
        code,
        email: email.toLowerCase(),
        createdAt: now,
        expiresAt,
    });
    // Clean up expired codes
    cleanupExpiredCodes();
};
exports.storeVerificationCode = storeVerificationCode;
// Verify code
const verifyCode = (email, code) => {
    const stored = verificationCodes.get(email.toLowerCase());
    if (!stored) {
        return false;
    }
    // Check if expired
    if (new Date() > stored.expiresAt) {
        verificationCodes.delete(email.toLowerCase());
        return false;
    }
    // Check if code matches
    if (stored.code !== code) {
        return false;
    }
    // Code is valid, remove it (one-time use)
    verificationCodes.delete(email.toLowerCase());
    return true;
};
exports.verifyCode = verifyCode;
// Clean up expired codes
const cleanupExpiredCodes = () => {
    const now = new Date();
    for (const [email, data] of verificationCodes.entries()) {
        if (now > data.expiresAt) {
            verificationCodes.delete(email);
        }
    }
};
// Check if email has a pending verification code
const hasPendingCode = (email) => {
    const stored = verificationCodes.get(email.toLowerCase());
    if (!stored) {
        return false;
    }
    // Check if expired
    if (new Date() > stored.expiresAt) {
        verificationCodes.delete(email.toLowerCase());
        return false;
    }
    return true;
};
exports.hasPendingCode = hasPendingCode;
// Get time remaining for code
const getCodeTimeRemaining = (email) => {
    const stored = verificationCodes.get(email.toLowerCase());
    if (!stored) {
        return 0;
    }
    const remaining = stored.expiresAt.getTime() - new Date().getTime();
    return Math.max(0, Math.floor(remaining / 1000)); // seconds
};
exports.getCodeTimeRemaining = getCodeTimeRemaining;
// Run cleanup every minute
setInterval(cleanupExpiredCodes, 60 * 1000);
//# sourceMappingURL=verificationCode.util.js.map