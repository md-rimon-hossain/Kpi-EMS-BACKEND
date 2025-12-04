import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
export declare class LoanController {
    createLoan(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getAllLoans(req: Request, res: Response, next: NextFunction): Promise<void>;
    getLoanById(req: Request, res: Response, next: NextFunction): Promise<void>;
    approveLoan(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    rejectLoan(req: Request, res: Response, next: NextFunction): Promise<void>;
    returnLoan(req: Request, res: Response, next: NextFunction): Promise<void>;
    getLoansByLab(req: Request, res: Response, next: NextFunction): Promise<void>;
    getMyActiveLoans(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getMyLoanHistory(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getStatistics(req: Request, res: Response, next: NextFunction): Promise<void>;
}
export declare const loanController: LoanController;
//# sourceMappingURL=loan.controller.d.ts.map