import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
export declare class VacationController {
    applyVacation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    updateVacation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    updateVacationDates(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    reviewByChief(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    reviewByPrincipal(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getVacationById(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getAllVacations(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getMyVacations(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getVacationsByDepartment(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getPendingForChief(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getPendingForPrincipal(_req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getVacationSummary(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    checkRewardEligibility(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getStatistics(_req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    downloadPDF(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
}
//# sourceMappingURL=vacation.controller.d.ts.map