// Temporary storage for Gmail verification codes
// In production, consider using Redis for distributed systems

interface VerificationCode {
  code: string;
  email: string;
  createdAt: Date;
  expiresAt: Date;
}

const verificationCodes = new Map<string, VerificationCode>();

// Generate a 6-digit verification code
export const generateVerificationCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Store verification code
export const storeVerificationCode = (email: string, code: string): void => {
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

// Verify code
export const verifyCode = (email: string, code: string): boolean => {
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

// Clean up expired codes
const cleanupExpiredCodes = (): void => {
  const now = new Date();
  for (const [email, data] of verificationCodes.entries()) {
    if (now > data.expiresAt) {
      verificationCodes.delete(email);
    }
  }
};

// Check if email has a pending verification code
export const hasPendingCode = (email: string): boolean => {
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

// Get time remaining for code
export const getCodeTimeRemaining = (email: string): number => {
  const stored = verificationCodes.get(email.toLowerCase());
  if (!stored) {
    return 0;
  }

  const remaining = stored.expiresAt.getTime() - new Date().getTime();
  return Math.max(0, Math.floor(remaining / 1000)); // seconds
};

// Run cleanup every minute
setInterval(cleanupExpiredCodes, 60 * 1000);
