"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isWeekend = isWeekend;
exports.calculateWorkingDays = calculateWorkingDays;
exports.validateVacationDates = validateVacationDates;
exports.checkAndResetAnnualLeave = checkAndResetAnnualLeave;
exports.checkAndAwardRewardVacation = checkAndAwardRewardVacation;
exports.getUserVacationSummary = getUserVacationSummary;
exports.validateVacationBalance = validateVacationBalance;
exports.deductVacationDays = deductVacationDays;
exports.restoreVacationDays = restoreVacationDays;
const user_model_1 = require("../modules/user/user.model");
const vacation_model_1 = require("../modules/vacation/vacation.model");
/**
 * Check if a date is Friday or Saturday
 */
function isWeekend(date) {
    const day = date.getDay();
    return day === 5 || day === 6; // 5 = Friday, 6 = Saturday
}
/**
 * Calculate working days between two dates (excluding Friday and Saturday)
 */
function calculateWorkingDays(startDate, endDate) {
    let count = 0;
    const current = new Date(startDate);
    const end = new Date(endDate);
    while (current <= end) {
        if (!isWeekend(current)) {
            count++;
        }
        current.setDate(current.getDate() + 1);
    }
    return count;
}
/**
 * Validate vacation dates
 */
function validateVacationDates(startDate, endDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    // Check if start date is in the past
    if (start < today) {
        return {
            valid: false,
            error: 'Start date cannot be in the past. Please select today or a future date.',
        };
    }
    // Check if start date is weekend
    if (isWeekend(start)) {
        return {
            valid: false,
            error: 'Start date cannot be Friday or Saturday (weekends).',
        };
    }
    // Check if end date is before start date
    if (end < start) {
        return {
            valid: false,
            error: 'End date cannot be before start date.',
        };
    }
    // Check if end date is weekend
    if (isWeekend(end)) {
        return {
            valid: false,
            error: 'End date cannot be Friday or Saturday (weekends).',
        };
    }
    return { valid: true };
}
/**
 * Check if annual vacation needs to be reset (yearly)
 */
async function checkAndResetAnnualLeave(userId) {
    const user = await user_model_1.User.findById(userId);
    if (!user)
        return;
    const now = new Date();
    const lastReset = new Date(user.lastAnnualVacationReset);
    // Check if it's been a year since last reset
    const yearsSinceReset = now.getFullYear() - lastReset.getFullYear();
    const monthsSinceReset = now.getMonth() - lastReset.getMonth();
    const daysSinceReset = now.getDate() - lastReset.getDate();
    const shouldReset = yearsSinceReset > 1 ||
        (yearsSinceReset === 1 && monthsSinceReset > 0) ||
        (yearsSinceReset === 1 && monthsSinceReset === 0 && daysSinceReset >= 0);
    if (shouldReset) {
        user.vacationBalance = 21;
        user.lastAnnualVacationReset = now;
        await user.save();
    }
}
/**
 * Check and award reward vacation if eligible
 * User gets 1 reward day if they didn't take any annual vacation in the previous month
 */
async function checkAndAwardRewardVacation(userId) {
    const user = await user_model_1.User.findById(userId);
    if (!user) {
        return { awarded: false, message: 'User not found' };
    }
    const now = new Date();
    const lastCheck = new Date(user.lastRewardCheck);
    // Check if we need to check for reward (monthly)
    const monthsSinceCheck = (now.getFullYear() - lastCheck.getFullYear()) * 12 +
        (now.getMonth() - lastCheck.getMonth());
    if (monthsSinceCheck < 1) {
        return {
            awarded: false,
            message: 'Reward check already done this month',
        };
    }
    // Check if user took any ANNUAL vacation in the previous month
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const annualVacationsInPreviousMonth = await vacation_model_1.Vacation.countDocuments({
        employee: userId,
        status: vacation_model_1.VacationStatus.APPROVED,
        isRewardVacation: false, // Only count annual vacations, not reward vacations
        startDate: {
            $gte: previousMonthStart,
            $lte: previousMonthEnd,
        },
    });
    if (annualVacationsInPreviousMonth === 0) {
        // Award 1 reward day
        user.rewardVacationBalance += 1;
        user.lastRewardCheck = now;
        await user.save();
        return {
            awarded: true,
            message: `Congratulations! You've been awarded 1 reward vacation day for not taking annual vacation last month. Total reward days: ${user.rewardVacationBalance}`,
        };
    }
    // Update last check even if not awarded
    user.lastRewardCheck = now;
    await user.save();
    return {
        awarded: false,
        message: 'No reward awarded. You took annual vacation last month.',
    };
}
/**
 * Get user vacation summary
 */
async function getUserVacationSummary(userId) {
    const user = await user_model_1.User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    // Get approved vacations for this month
    const thisMonthVacations = await vacation_model_1.Vacation.find({
        employee: userId,
        status: vacation_model_1.VacationStatus.APPROVED,
        startDate: { $gte: startOfMonth },
    });
    // Get approved vacations for this year
    const thisYearVacations = await vacation_model_1.Vacation.find({
        employee: userId,
        status: vacation_model_1.VacationStatus.APPROVED,
        startDate: { $gte: startOfYear },
    });
    // Calculate this month's usage
    const thisMonthAnnual = thisMonthVacations
        .filter((v) => !v.isRewardVacation)
        .reduce((sum, v) => sum + v.workingDays, 0);
    const thisMonthReward = thisMonthVacations
        .filter((v) => v.isRewardVacation)
        .reduce((sum, v) => sum + v.workingDays, 0);
    // Calculate this year's usage
    const thisYearAnnual = thisYearVacations
        .filter((v) => !v.isRewardVacation)
        .reduce((sum, v) => sum + v.workingDays, 0);
    const thisYearReward = thisYearVacations
        .filter((v) => v.isRewardVacation)
        .reduce((sum, v) => sum + v.workingDays, 0);
    // Get total counts by status
    const totalApproved = await vacation_model_1.Vacation.countDocuments({
        employee: userId,
        status: vacation_model_1.VacationStatus.APPROVED,
    });
    const totalPending = await vacation_model_1.Vacation.countDocuments({
        employee: userId,
        status: vacation_model_1.VacationStatus.PENDING,
    });
    const totalRejected = await vacation_model_1.Vacation.countDocuments({
        employee: userId,
        status: vacation_model_1.VacationStatus.REJECTED,
    });
    // Calculate next annual reset date
    const nextReset = new Date(user.lastAnnualVacationReset);
    nextReset.setFullYear(nextReset.getFullYear() + 1);
    // Calculate next reward check date (1st of next month)
    const nextRewardCheck = new Date(user.lastRewardCheck);
    nextRewardCheck.setMonth(nextRewardCheck.getMonth() + 1);
    nextRewardCheck.setDate(1);
    return {
        userId: user._id.toString(),
        annualVacationBalance: user.vacationBalance,
        rewardVacationBalance: user.rewardVacationBalance,
        totalAvailableBalance: user.vacationBalance + user.rewardVacationBalance,
        lastAnnualVacationReset: user.lastAnnualVacationReset.toISOString(),
        nextAnnualVacationReset: nextReset.toISOString(),
        lastRewardCheck: user.lastRewardCheck.toISOString(),
        nextRewardCheck: nextRewardCheck.toISOString(),
        thisMonthUsage: {
            annual: thisMonthAnnual,
            reward: thisMonthReward,
            total: thisMonthAnnual + thisMonthReward,
        },
        thisYearUsage: {
            annual: thisYearAnnual,
            reward: thisYearReward,
            total: thisYearAnnual + thisYearReward,
        },
        totalApproved,
        totalPending,
        totalRejected,
    };
}
/**
 * Validate if user has enough vacation days
 */
async function validateVacationBalance(userId, workingDays, isRewardLeave) {
    const user = await user_model_1.User.findById(userId);
    if (!user) {
        return { valid: false, error: 'User not found' };
    }
    if (isRewardLeave) {
        if (user.rewardVacationBalance < workingDays) {
            return {
                valid: false,
                error: `Insufficient reward vacation days. You have ${user.rewardVacationBalance} reward days available, but requesting ${workingDays} days.`,
            };
        }
    }
    else {
        if (user.vacationBalance < workingDays) {
            return {
                valid: false,
                error: `Insufficient annual vacation days. You have ${user.vacationBalance} days available, but requesting ${workingDays} days.`,
            };
        }
    }
    return { valid: true };
}
/**
 * Deduct vacation days from user balance
 */
async function deductVacationDays(userId, workingDays, isRewardLeave) {
    const user = await user_model_1.User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }
    if (isRewardLeave) {
        user.rewardVacationBalance = Math.max(0, user.rewardVacationBalance - workingDays);
    }
    else {
        user.vacationBalance = Math.max(0, user.vacationBalance - workingDays);
    }
    await user.save();
}
/**
 * Restore vacation days to user balance (when vacation is rejected/cancelled)
 */
async function restoreVacationDays(userId, workingDays, isRewardLeave) {
    const user = await user_model_1.User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }
    if (isRewardLeave) {
        user.rewardVacationBalance += workingDays;
    }
    else {
        user.vacationBalance = Math.min(21, user.vacationBalance + workingDays);
    }
    await user.save();
}
//# sourceMappingURL=vacation.util.js.map