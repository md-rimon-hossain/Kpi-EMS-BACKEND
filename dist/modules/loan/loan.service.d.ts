import { ILoan } from './loan.model';
export declare class LoanService {
    private generateLoanCode;
    createLoan(loanData: Partial<ILoan>): Promise<ILoan>;
    getAllLoans(filters?: any): Promise<ILoan[]>;
    getLoanById(id: string): Promise<ILoan | null>;
    approveLoan(loanId: string, approvedBy: string): Promise<ILoan | null>;
    rejectLoan(loanId: string): Promise<ILoan | null>;
    returnLoan(loanId: string, returnData: {
        returnNotes?: string;
        returnCondition?: string;
        actualReturnDate?: Date;
    }): Promise<ILoan | null>;
    checkOverdueLoans(): Promise<void>;
    getLoansByLab(labId: string): Promise<ILoan[]>;
    getActiveLoansByUser(userId: string): Promise<ILoan[]>;
    getAllLoansByUser(userId: string): Promise<ILoan[]>;
    getStatistics(labId?: string): Promise<any>;
}
export declare const loanService: LoanService;
//# sourceMappingURL=loan.service.d.ts.map