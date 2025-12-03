import { Response } from 'express';
import { IVacation } from '../modules/vacation/vacation.model';
import { IUser } from '../modules/user/user.model';
interface PopulatedVacation extends Omit<IVacation, 'employee' | 'department' | 'reviewedByChief' | 'reviewedByPrincipal'> {
    employee: IUser;
    department: {
        name: string;
        code: string;
    };
    reviewedByChief?: IUser;
    reviewedByPrincipal?: IUser;
}
export declare class VacationPDFService {
    static generateApprovalLetter(vacation: PopulatedVacation, res: Response): void;
    static generateVacationSummaryReport(user: IUser, vacations: IVacation[], res: Response): void;
}
export {};
//# sourceMappingURL=pdf.util.d.ts.map