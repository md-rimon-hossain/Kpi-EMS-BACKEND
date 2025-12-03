/**
 * Check if a date is Friday or Saturday
 */
export declare function isWeekend(date: Date): boolean;
/**
 * Calculate working days between two dates (excluding Friday and Saturday)
 */
export declare function calculateWorkingDays(startDate: Date, endDate: Date): number;
/**
 * Validate vacation dates
 */
export declare function validateVacationDates(startDate: Date, endDate: Date): {
    valid: boolean;
    error?: string;
};
/**
 * Check if annual vacation needs to be reset (yearly)
 */
export declare function checkAndResetAnnualLeave(userId: string): Promise<void>;
/**
 * Check and award reward vacation if eligible
 * User gets 1 reward day if they didn't take any annual vacation in the previous month
 */
export declare function checkAndAwardRewardVacation(userId: string): Promise<{
    awarded: boolean;
    message: string;
}>;
/**
 * Get user vacation summary
 */
export declare function getUserVacationSummary(userId: string): Promise<{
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
/**
 * Validate if user has enough vacation days
 */
export declare function validateVacationBalance(userId: string, workingDays: number, isRewardLeave: boolean): Promise<{
    valid: boolean;
    error?: string;
}>;
/**
 * Deduct vacation days from user balance
 */
export declare function deductVacationDays(userId: string, workingDays: number, isRewardLeave: boolean): Promise<void>;
/**
 * Restore vacation days to user balance (when vacation is rejected/cancelled)
 */
export declare function restoreVacationDays(userId: string, workingDays: number, isRewardLeave: boolean): Promise<void>;
//# sourceMappingURL=vacation.util.d.ts.map