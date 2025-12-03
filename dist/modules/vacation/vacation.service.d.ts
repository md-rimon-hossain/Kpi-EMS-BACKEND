import { VacationStatus, VacationType, IVacation } from './vacation.model';
import { UserRole } from '../user/user.model';
export declare class VacationService {
    applyVacation(data: {
        employeeId: string;
        departmentId: string;
        vacationType: VacationType;
        startDate: Date;
        endDate: Date;
        reason: string;
        isRewardVacation?: boolean;
        isExtension?: boolean;
    }): Promise<IVacation>;
    updateVacation(vacationId: string, employeeId: string, data: {
        vacationType?: VacationType;
        startDate?: Date;
        endDate?: Date;
        reason?: string;
    }): Promise<IVacation>;
    updateVacationDates(vacationId: string, reviewerId: string, reviewerRole: UserRole, data: {
        startDate?: Date;
        endDate?: Date;
        remarks?: string;
    }): Promise<IVacation>;
    reviewVacationByChief(vacationId: string, chiefId: string, status: VacationStatus, remarks?: string): Promise<IVacation>;
    reviewVacationByPrincipal(vacationId: string, principalId: string, status: VacationStatus, remarks?: string): Promise<IVacation>;
    getVacationById(vacationId: string): Promise<IVacation>;
    getVacationByIdForPDF(vacationId: string): Promise<any>;
    getAllVacations(filters: {
        status?: VacationStatus;
        department?: string;
        employee?: string;
    }): Promise<IVacation[]>;
    getVacationsByEmployee(employeeId: string): Promise<IVacation[]>;
    getVacationsByDepartment(departmentId: string): Promise<IVacation[]>;
    getPendingVacationsForChief(chiefId: string): Promise<IVacation[]>;
    getPendingVacationsForPrincipal(): Promise<IVacation[]>;
    getVacationSummary(userId: string): Promise<{
        userId: string;
        annualVacationBalance: number;
        rewardVacationBalance: number;
        totalAvailableBalance: number;
        lastAnnualVacationReset: string;
        nextAnnualVacationReset: string;
        lastRewardCheck: string;
        nextRewardCheck: string;
        thisMonthUsage: {
            annual: number;
            reward: number;
            total: number;
        };
        thisYearUsage: {
            annual: number;
            reward: number;
            total: number;
        };
        totalApproved: number;
        totalPending: number;
        totalRejected: number;
    }>;
    checkRewardEligibility(userId: string): Promise<{
        awarded: boolean;
        message: string;
    }>;
    getVacationStatistics(): Promise<{
        total: number;
        approved: number;
        pending: number;
        rejected: number;
        rewardVacations: number;
        totalWorkingDaysUsed: any;
    }>;
}
//# sourceMappingURL=vacation.service.d.ts.map