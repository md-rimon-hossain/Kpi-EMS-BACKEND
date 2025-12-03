import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
export declare class UserController {
    createUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getAllUsers(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getUserById(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    updateUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    deleteUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    updateLeaveBalance(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    sendGmailVerificationCode(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    verifyGmailCode(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
}
//# sourceMappingURL=user.controller.d.ts.map