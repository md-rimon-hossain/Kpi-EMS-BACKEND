import { User, UserRole, IUser } from '../user/user.model';
import { AppError } from '../../middlewares/errorHandler';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  TokenPayload,
} from '../../utils/jwt.util';
import { sendPasswordResetEmail } from '../../utils/email.util';
import crypto from 'crypto';

export class AuthService {
  async register(data: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    department?: string;
    phone?: string;
  }): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    // Super admins and Registrar Heads are pre-verified, don't need email verification
    const isSuperAdmin =
      data.role === UserRole.SUPER_ADMIN ||
      data.role === UserRole.REGISTRAR_HEAD;
    const newUser = await User.create({
      ...data,
      isEmailVerified: isSuperAdmin, // Super admin and Registrar Head are pre-verified
    });

    // Populate department before returning
    const user = await User.findById(newUser._id).populate(
      'department',
      'name code'
    );

    if (!user) {
      throw new AppError('Failed to create user', 500);
    }

    const tokenPayload: TokenPayload = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    return { user, accessToken, refreshToken };
  }

  async login(
    email: string,
    password: string
  ): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
    const user = await User.findOne({ email })
      .select('+password')
      .populate('department', 'name code');
    if (!user || !user.isActive) {
      throw new AppError('Invalid credentials', 401);
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      throw new AppError(
        'Please verify your email address before logging in. Check your email for the verification link.',
        403
      );
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const tokenPayload: TokenPayload = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    // Remove password from output
    user.password = undefined as any;

    return { user, accessToken, refreshToken };
  }

  async refreshToken(
    token: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const decoded = verifyRefreshToken(token);
      const user = await User.findById(decoded.id).select('+refreshToken');

      if (!user || !user.isActive || user.refreshToken !== token) {
        throw new AppError('Invalid refresh token', 401);
      }

      const tokenPayload: TokenPayload = {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
      };

      const accessToken = generateAccessToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      user.refreshToken = refreshToken;
      await user.save();

      return { accessToken, refreshToken };
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await User.findOne({ email }).select(
      '+resetPasswordToken +resetPasswordExpires'
    );
    if (!user) {
      // Don't reveal if user exists
      return;
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour

    await user.save();

    // Send email
    await sendPasswordResetEmail(user.email, resetToken);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!user) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    user.password = newPassword;
    await user.save();
  }

  async logout(userId: string): Promise<void> {
    await User.findByIdAndUpdate(userId, { refreshToken: undefined });
  }
}
