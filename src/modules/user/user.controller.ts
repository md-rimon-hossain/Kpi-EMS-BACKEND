import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { UserService } from './user.service';
import { AppError } from '../../middlewares/errorHandler';

const userService = new UserService();

export class UserController {
  async createUser(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = await userService.createUser(req.body);

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllUsers(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { role, department, isActive } = req.query;

      const users = await userService.getAllUsers({
        role: role as any,
        department: department as string,
        isActive:
          isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      });

      res.json({
        success: true,
        count: users.length,
        data: { users },
      });
    } catch (error) {
      next(error);
    }
  }

  async getUserById(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = await userService.getUserById(req.params.id);

      res.json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  async updateUser(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = await userService.updateUser(req.params.id, req.body);

      res.json({
        success: true,
        message: 'User updated successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await userService.deleteUser(req.params.id);

      res.json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async updateLeaveBalance(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { amount } = req.body;
      if (amount === undefined) {
        throw new AppError('Amount is required', 400);
      }

      const user = await userService.updateLeaveBalance(req.params.id, amount);

      res.json({
        success: true,
        message: 'Vacation balance updated successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  async sendGmailVerificationCode(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email } = req.body;
      if (!email) {
        throw new AppError('Email is required', 400);
      }

      const result = await userService.sendGmailVerificationCode(email);

      res.json({
        success: true,
        message: 'Verification code sent to Gmail address',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyGmailCode(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email, code } = req.body;
      if (!email || !code) {
        throw new AppError('Email and verification code are required', 400);
      }

      const isValid = await userService.verifyGmailCode(email, code);

      if (!isValid) {
        throw new AppError('Invalid or expired verification code', 400);
      }

      res.json({
        success: true,
        message: 'Gmail verified successfully',
        data: { verified: true },
      });
    } catch (error) {
      next(error);
    }
  }
}
