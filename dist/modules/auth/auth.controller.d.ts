import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
export declare class AuthController {
    register(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    login(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    refreshToken(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    forgotPassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    resetPassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    logout(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    verifyEmail(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    resendVerification(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
}
//# sourceMappingURL=auth.controller.d.ts.map