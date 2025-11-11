import {
  Vacation,
  VacationStatus,
  VacationType,
  IVacation,
} from './vacation.model';
import { User, UserRole } from '../user/user.model';
import { Department } from '../department/department.model';
import { AppError } from '../../middlewares/errorHandler';
import { sendLeaveNotification } from '../../utils/email.util';
import {
  validateVacationDates,
  calculateWorkingDays,
  validateVacationBalance,
  deductVacationDays,
  getUserVacationSummary,
  checkAndResetAnnualLeave,
  checkAndAwardRewardVacation,
} from '../../utils/vacation.util';

export class VacationService {
  async applyVacation(data: {
    employeeId: string;
    departmentId: string;
    vacationType: VacationType;
    startDate: Date;
    endDate: Date;
    reason: string;
    isRewardVacation?: boolean;
    isExtension?: boolean;
  }): Promise<IVacation> {
    const employee = await User.findById(data.employeeId);
    if (!employee || !employee.isActive) {
      throw new AppError('Employee not found', 404);
    }

    const department = await Department.findById(data.departmentId);
    if (!department) {
      throw new AppError('Department not found', 404);
    }

    // Check and reset annual vacation if needed
    await checkAndResetAnnualLeave(data.employeeId);

    // Validate dates (no past dates, no weekends)
    const dateValidation = validateVacationDates(
      new Date(data.startDate),
      new Date(data.endDate)
    );
    if (!dateValidation.valid) {
      throw new AppError(dateValidation.error!, 400);
    }

    // Calculate days
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const workingDays = calculateWorkingDays(start, end);

    if (workingDays === 0) {
      throw new AppError(
        'No working days in the selected date range. Friday and Saturday are weekends.',
        400
      );
    }

    // Check balance
    if (!data.isExtension) {
      const balanceValidation = await validateVacationBalance(
        data.employeeId,
        workingDays,
        data.isRewardVacation || false
      );
      if (!balanceValidation.valid) {
        throw new AppError(balanceValidation.error!, 400);
      }
    }

    const vacation = await Vacation.create({
      employee: data.employeeId,
      department: data.departmentId,
      vacationType: data.vacationType,
      startDate: data.startDate,
      endDate: data.endDate,
      totalDays: totalDays,
      workingDays: workingDays,
      reason: data.reason,
      isRewardVacation: data.isRewardVacation || false,
      isExtension: data.isExtension || false,
    });

    // NOTE: Balance is NOT deducted here on application
    // It will be deducted only when vacation is APPROVED

    // Auto-approval and notification logic based on role
    if (employee.role === UserRole.PRINCIPAL) {
      // Principal's vacation is auto-approved
      vacation.status = VacationStatus.APPROVED;
      vacation.reviewedByPrincipal = employee._id;
      vacation.principalRemarks = 'Auto-approved (Principal request)';
      vacation.principalReviewDate = new Date();
      await vacation.save();

      // Deduct balance for approved vacation
      if (!data.isExtension) {
        await deductVacationDays(
          data.employeeId,
          workingDays,
          data.isRewardVacation || false
        );
      }

      // Send confirmation email
      const vacationType = data.isRewardVacation ? 'Reward' : 'Annual';
      await sendLeaveNotification(
        employee.email,
        'Vacation Request Auto-Approved',
        `Your ${vacationType} vacation request (${workingDays} working days) from ${start.toDateString()} to ${end.toDateString()} has been automatically approved.`
      );
    } else if (employee.role === UserRole.CHIEF_INSTRUCTOR) {
      // Chief's vacation goes directly to Principal (skip chief review)
      const principal = await User.findOne({ role: UserRole.PRINCIPAL });
      if (principal) {
        const vacationType = data.isRewardVacation ? 'Reward' : 'Annual';
        await sendLeaveNotification(
          principal.email,
          'New Vacation Request',
          `Chief Instructor ${
            employee.name
          } has applied for ${vacationType} vacation (${workingDays} working days) from ${start.toDateString()} to ${end.toDateString()}.`
        );
      }
    } else {
      // Regular employee vacation goes to Chief
      const chief = await User.findOne({
        role: UserRole.CHIEF_INSTRUCTOR,
        department: data.departmentId,
      });
      if (chief) {
        const vacationType = data.isRewardVacation ? 'Reward' : 'Annual';
        await sendLeaveNotification(
          chief.email,
          'New Vacation Request',
          `${
            employee.name
          } has applied for ${vacationType} vacation (${workingDays} working days) from ${start.toDateString()} to ${end.toDateString()}.`
        );
      }
    }

    return vacation;
  }

  async reviewVacationByChief(
    vacationId: string,
    chiefId: string,
    status: VacationStatus,
    remarks?: string
  ): Promise<IVacation> {
    const vacation = await Vacation.findById(vacationId).populate(
      'employee department'
    );
    if (!vacation) {
      throw new AppError('Vacation request not found', 404);
    }

    const chief = await User.findById(chiefId);
    if (!chief || chief.role !== UserRole.CHIEF_INSTRUCTOR) {
      throw new AppError('Unauthorized', 403);
    }

    if (vacation.status !== VacationStatus.PENDING) {
      throw new AppError('Vacation already reviewed', 400);
    }

    vacation.reviewedByChief = chief._id;
    vacation.chiefRemarks = remarks;
    vacation.chiefReviewDate = new Date();

    if (status === VacationStatus.APPROVED_BY_CHIEF) {
      vacation.status = VacationStatus.APPROVED_BY_CHIEF;

      // Send to Principal
      const principal = await User.findOne({ role: UserRole.PRINCIPAL });
      if (principal) {
        await sendLeaveNotification(
          principal.email,
          'Vacation Request Awaiting Your Approval',
          `A vacation request from ${
            (vacation.employee as any).name
          } has been approved by Chief Instructor and requires your final approval.`
        );
      }

      // Notify employee
      await sendLeaveNotification(
        (vacation.employee as any).email,
        'Vacation Request Approved by Chief',
        'Your vacation request has been approved by the Chief Instructor and is pending Principal approval.'
      );
    } else if (status === VacationStatus.REJECTED) {
      vacation.status = VacationStatus.REJECTED;

      // No need to restore balance - it was never deducted on application

      // Notify employee with detailed rejection email
      const { sendVacationRejectionEmail } = await import(
        '../../utils/email.util'
      );
      await sendVacationRejectionEmail(
        (vacation.employee as any).email,
        (vacation.employee as any).name,
        vacation.vacationType,
        'Chief Instructor',
        remarks
      );
    }

    await vacation.save();
    return vacation;
  }

  async reviewVacationByPrincipal(
    vacationId: string,
    principalId: string,
    status: VacationStatus,
    remarks?: string
  ): Promise<IVacation> {
    const vacation = await Vacation.findById(vacationId).populate(
      'employee department'
    );
    if (!vacation) {
      throw new AppError('Vacation request not found', 404);
    }

    const principal = await User.findById(principalId);
    if (!principal || principal.role !== UserRole.PRINCIPAL) {
      throw new AppError('Unauthorized', 403);
    }

    // Principal can review pending or chief-approved vacations
    if (
      vacation.status !== VacationStatus.PENDING &&
      vacation.status !== VacationStatus.APPROVED_BY_CHIEF
    ) {
      throw new AppError('Vacation already reviewed', 400);
    }

    vacation.reviewedByPrincipal = principal._id;
    vacation.principalRemarks = remarks;
    vacation.principalReviewDate = new Date();

    if (status === VacationStatus.APPROVED) {
      vacation.status = VacationStatus.APPROVED;

      // Deduct balance NOW on final approval
      if (!vacation.isExtension) {
        await deductVacationDays(
          vacation.employee.toString(),
          vacation.workingDays,
          vacation.isRewardVacation
        );
      }

      // Send detailed approval email
      const { sendVacationApprovalEmail } = await import(
        '../../utils/email.util'
      );
      await sendVacationApprovalEmail(
        (vacation.employee as any).email,
        (vacation.employee as any).name,
        vacation.vacationType,
        vacation.startDate,
        vacation.endDate,
        vacation.workingDays,
        principal.name
      );
    } else if (status === VacationStatus.REJECTED) {
      vacation.status = VacationStatus.REJECTED;

      // No need to restore balance - it was never deducted on application

      await sendLeaveNotification(
        (vacation.employee as any).email,
        'Vacation Request Rejected',
        `Your vacation request has been rejected by the Principal. Remarks: ${
          remarks || 'N/A'
        }`
      );
    }

    await vacation.save();
    return vacation;
  }

  async getVacationById(vacationId: string): Promise<IVacation> {
    const vacation = await Vacation.findById(vacationId)
      .populate('employee', 'name email role')
      .populate('department', 'name code')
      .populate('reviewedByChief', 'name email')
      .populate('reviewedByPrincipal', 'name email');

    if (!vacation) {
      throw new AppError('Vacation request not found', 404);
    }

    return vacation;
  }

  async getVacationByIdForPDF(vacationId: string): Promise<any> {
    const vacation = await Vacation.findById(vacationId)
      .populate(
        'employee',
        'name email phone role position jobTitle employmentStatus'
      )
      .populate('department', 'name code')
      .populate('reviewedByChief', 'name email role')
      .populate('reviewedByPrincipal', 'name email role');

    if (!vacation) {
      throw new AppError('Vacation request not found', 404);
    }

    return vacation;
  }

  async getAllVacations(filters: {
    status?: VacationStatus;
    department?: string;
    employee?: string;
  }): Promise<IVacation[]> {
    const query: any = {};

    if (filters.status) query.status = filters.status;
    if (filters.department) query.department = filters.department;
    if (filters.employee) query.employee = filters.employee;

    const vacations = await Vacation.find(query)
      .populate('employee', 'name email role')
      .populate('department', 'name code')
      .sort({ createdAt: -1 });

    return vacations;
  }

  async getVacationsByEmployee(employeeId: string): Promise<IVacation[]> {
    const vacations = await Vacation.find({ employee: employeeId })
      .populate('department', 'name code')
      .populate('reviewedByChief', 'name email')
      .populate('reviewedByPrincipal', 'name email')
      .sort({ createdAt: -1 });

    return vacations;
  }

  async getVacationsByDepartment(departmentId: string): Promise<IVacation[]> {
    const vacations = await Vacation.find({ department: departmentId })
      .populate('employee', 'name email role')
      .populate('reviewedByChief', 'name email')
      .sort({ createdAt: -1 });

    return vacations;
  }

  async getPendingVacationsForChief(chiefId: string): Promise<IVacation[]> {
    const chief = await User.findById(chiefId);
    if (!chief || chief.role !== UserRole.CHIEF_INSTRUCTOR) {
      throw new AppError('Unauthorized', 403);
    }

    const vacations = await Vacation.find({
      department: chief.department,
      status: VacationStatus.PENDING,
    })
      .populate('employee', 'name email role')
      .populate('department', 'name code')
      .sort({ createdAt: -1 });

    return vacations;
  }

  async getPendingVacationsForPrincipal(): Promise<IVacation[]> {
    const vacations = await Vacation.find({
      status: {
        $in: [VacationStatus.PENDING, VacationStatus.APPROVED_BY_CHIEF],
      },
    })
      .populate('employee', 'name email role')
      .populate('department', 'name code')
      .populate('reviewedByChief', 'name email')
      .sort({ createdAt: -1 });

    return vacations;
  }

  async getVacationSummary(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check and reset annual vacation if needed
    await checkAndResetAnnualLeave(userId);

    // Check for reward vacation eligibility
    await checkAndAwardRewardVacation(userId);

    // Get comprehensive summary
    const summary = await getUserVacationSummary(userId);

    return summary;
  }

  async checkRewardEligibility(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const result = await checkAndAwardRewardVacation(userId);
    return result;
  }

  async getVacationStatistics() {
    const totalVacations = await Vacation.countDocuments();
    const approvedVacations = await Vacation.countDocuments({
      status: VacationStatus.APPROVED,
    });
    const pendingVacations = await Vacation.countDocuments({
      status: VacationStatus.PENDING,
    });
    const rejectedVacations = await Vacation.countDocuments({
      status: VacationStatus.REJECTED,
    });

    const rewardVacations = await Vacation.countDocuments({
      isRewardVacation: true,
      status: VacationStatus.APPROVED,
    });

    const totalWorkingDays = await Vacation.aggregate([
      { $match: { status: VacationStatus.APPROVED } },
      { $group: { _id: null, total: { $sum: '$workingDays' } } },
    ]);

    return {
      total: totalVacations,
      approved: approvedVacations,
      pending: pendingVacations,
      rejected: rejectedVacations,
      rewardVacations: rewardVacations,
      totalWorkingDaysUsed:
        totalWorkingDays.length > 0 ? totalWorkingDays[0].total : 0,
    };
  }
}
