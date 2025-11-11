import { User, UserRole, IUser } from './user.model';
import { AppError } from '../../middlewares/errorHandler';
import { Department } from '../department/department.model';
import {
  sendEmailVerification,
  sendGmailVerificationCode,
} from '../../utils/email.util';
import {
  generateVerificationCode,
  storeVerificationCode,
  verifyCode,
  hasPendingCode,
  getCodeTimeRemaining,
} from '../../utils/verificationCode.util';
import crypto from 'crypto';

export class UserService {
  async createUser(data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    department?: string;
    phone?: string;
    gmailVerified?: boolean;
  }): Promise<IUser> {
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new AppError('Email already exists', 400);
    }

    // Super admins don't need email verification
    const isSuperAdmin = data.role === UserRole.SUPER_ADMIN;

    // Validate Gmail address (skip for super admin)
    if (!isSuperAdmin && !data.email.endsWith('@gmail.com')) {
      throw new AppError(
        'Only Gmail addresses are allowed for registration',
        400
      );
    }

    // For regular users, require Gmail verification via code
    if (!isSuperAdmin) {
      if (!data.gmailVerified && !this.isGmailVerified(data.email)) {
        throw new AppError(
          'Gmail address must be verified before creating user. Please send and verify the Gmail verification code first.',
          400
        );
      }

      // Remove from verified list after successful user creation
      this.verifiedGmails.delete(data.email.toLowerCase());
    }

    // Verify department exists
    if (data.department) {
      const department = await Department.findById(data.department);
      if (!department) {
        throw new AppError('Department not found', 404);
      }
    }

    // Super admins are pre-verified
    // Regular users who verified their Gmail with OTP are also pre-verified
    const user = await User.create({
      ...data,
      isEmailVerified: true, // Already verified via Gmail OTP or is super admin
    });

    return user;
  }

  async getAllUsers(filters: {
    role?: UserRole;
    department?: string;
    isActive?: boolean;
  }): Promise<IUser[]> {
    const query: any = {};

    if (filters.role) query.role = filters.role;
    if (filters.department) query.department = filters.department;
    if (filters.isActive !== undefined) query.isActive = filters.isActive;

    const users = await User.find(query)
      .populate('department', 'name code')
      .select('-password -refreshToken')
      .sort({ createdAt: -1 });

    return users;
  }

  async getUserById(id: string): Promise<IUser> {
    const user = await User.findById(id)
      .populate('department', 'name code')
      .select('-password -refreshToken');

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async updateUser(
    id: string,
    data: {
      name?: string;
      email?: string;
      role?: UserRole;
      department?: string;
      phone?: string;
      isActive?: boolean;
    }
  ): Promise<IUser> {
    // Verify department if provided
    if (data.department) {
      const department = await Department.findById(data.department);
      if (!department) {
        throw new AppError('Department not found', 404);
      }
    }

    const user = await User.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    })
      .populate('department', 'name code')
      .select('-password -refreshToken');

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async deleteUser(id: string): Promise<void> {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
  }

  async updateLeaveBalance(userId: string, amount: number): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    user.vacationBalance = Math.max(0, user.vacationBalance + amount);
    await user.save();

    return user;
  }

  async getUsersByDepartment(departmentId: string): Promise<IUser[]> {
    const users = await User.find({
      department: departmentId,
      isActive: true,
    }).select('-password -refreshToken');

    return users;
  }

  async verifyEmail(token: string): Promise<IUser> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    }).select('+emailVerificationToken +emailVerificationExpires');

    if (!user) {
      throw new AppError('Invalid or expired verification token', 400);
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return user;
  }

  async resendVerificationEmail(userId: string): Promise<void> {
    const user = await User.findById(userId).select(
      '+emailVerificationToken +emailVerificationExpires'
    );

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.isEmailVerified) {
      throw new AppError('Email already verified', 400);
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto
      .createHash('sha256')
      .update(verificationToken)
      .digest('hex');

    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await user.save();

    // Send verification email
    await sendEmailVerification(user.email, verificationToken, user.name);
  }

  async sendGmailVerificationCode(
    email: string
  ): Promise<{ expiresIn: number }> {
    // Validate Gmail format
    if (!email.endsWith('@gmail.com')) {
      throw new AppError('Only Gmail addresses are allowed', 400);
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    // Check if there's already a pending code
    if (hasPendingCode(email)) {
      const timeRemaining = getCodeTimeRemaining(email);
      throw new AppError(
        `A verification code was already sent. Please wait ${timeRemaining} seconds before requesting a new code.`,
        429
      );
    }

    // Generate 6-digit code
    const code = generateVerificationCode();

    // Store code
    storeVerificationCode(email, code);

    // Send email with code
    try {
      await sendGmailVerificationCode(email, code);
    } catch (error) {
      throw new AppError(
        'Failed to send verification code. Please check if the Gmail address is valid.',
        500
      );
    }

    return {
      expiresIn: 600, // 10 minutes in seconds
    };
  }

  async verifyGmailCode(email: string, code: string): Promise<boolean> {
    const isValid = verifyCode(email, code);

    if (isValid) {
      // Mark email as verified in temporary storage
      this.markGmailAsVerified(email);
    }

    return isValid;
  }

  // Temporary storage for verified Gmails (valid for 30 minutes)
  private verifiedGmails = new Map<string, Date>();

  private markGmailAsVerified(email: string): void {
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    this.verifiedGmails.set(email.toLowerCase(), expiresAt);

    // Cleanup expired entries
    this.cleanupVerifiedGmails();
  }

  private isGmailVerified(email: string): boolean {
    const expiresAt = this.verifiedGmails.get(email.toLowerCase());
    if (!expiresAt) {
      return false;
    }

    // Check if expired
    if (new Date() > expiresAt) {
      this.verifiedGmails.delete(email.toLowerCase());
      return false;
    }

    return true;
  }

  private cleanupVerifiedGmails(): void {
    const now = new Date();
    for (const [email, expiresAt] of this.verifiedGmails.entries()) {
      if (now > expiresAt) {
        this.verifiedGmails.delete(email);
      }
    }
  }
}
