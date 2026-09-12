import { Loan, ILoan, LoanStatus } from './loan.model';
import { inventoryService } from '../inventory/inventory.service';
import { Lab } from '../lab/lab.model';
import { User, UserRole } from '../user/user.model';
import mongoose from 'mongoose';

export class LoanService {
  // Generate loan code
  private async generateLoanCode(): Promise<string> {
    const count = await Loan.countDocuments();
    return `LOAN-${String(count + 1).padStart(6, '0')}`;
  }

  // Create loan request
  async createLoan(loanData: Partial<ILoan>): Promise<ILoan> {
    // Check if item has enough quantity
    const item = await inventoryService.getItemById(
      loanData.inventoryItem as unknown as string
    );

    if (!item) {
      throw new Error('Inventory item not found');
    }

    if (item.availableQuantity < (loanData.quantity || 0)) {
      throw new Error(
        `Insufficient quantity. Available: ${item.availableQuantity}`
      );
    }

    // Get the requesting user
    const requestingUser = await User.findById(loanData.requestedBy);
    if (!requestingUser) {
      throw new Error('Requesting user not found');
    }

    // Check if user is lab incharge of the source lab
    const sourceLab = await Lab.findById(loanData.sourceLab);
    const isLabIncharge =
      sourceLab?.labIncharge?.toString() === loanData.requestedBy?.toString();

    // Check if user is Chief Instructor or General Head
    const isChiefOrGeneral =
      requestingUser.role === UserRole.CHIEF_INSTRUCTOR ||
      requestingUser.role === UserRole.GENERAL_HEAD;

    // Auto-approve if user is lab incharge or chief instructor/general head
    const shouldAutoApprove = isLabIncharge || isChiefOrGeneral;

    const loanCode = await this.generateLoanCode();

    const loanPayload: any = {
      ...loanData,
      loanCode,
      status: shouldAutoApprove ? LoanStatus.ACTIVE : LoanStatus.PENDING,
    };

    // If auto-approved, set approvedBy to the requester
    if (shouldAutoApprove) {
      loanPayload.approvedBy = loanData.requestedBy;
    }

    const loan = await Loan.create(loanPayload);

    // If auto-approved, update inventory quantities immediately
    if (shouldAutoApprove) {
      await inventoryService.updateAvailableQuantity(
        loanData.inventoryItem as unknown as string,
        -(loanData.quantity || 0)
      );
    }

    return loan.populate([
      {
        path: 'inventoryItem',
        select: 'name serialNumber lab',
        populate: { path: 'lab', select: 'name labCode' },
      },
      {
        path: 'sourceLab',
        select: 'name labCode department',
        populate: { path: 'department', select: 'name code' },
      },
      {
        path: 'destinationLab',
        select: 'name labCode department',
        populate: { path: 'department', select: 'name code' },
      },
      { path: 'requestedBy', select: 'name email role' },
    ]);
  }

  // Get all loans
  async getAllLoans(filters?: any): Promise<ILoan[]> {
    const query: any = { isActive: true };

    if (filters?.sourceLab) {
      query.sourceLab = filters.sourceLab;
    }
    if (filters?.destinationLab) {
      query.destinationLab = filters.destinationLab;
    }
    if (filters?.status) {
      query.status = filters.status;
    }
    if (filters?.requestedBy) {
      query.requestedBy = filters.requestedBy;
    }
    if (filters?.inventoryItem) {
      query.inventoryItem = filters.inventoryItem;
    }

    let loans = await Loan.find(query)
      .populate([
        {
          path: 'inventoryItem',
          select: 'name serialNumber lab department',
          populate: [
            { path: 'lab', select: 'name labCode' },
            { path: 'department', select: 'name code' },
          ],
        },
        {
          path: 'sourceLab',
          select: 'name labCode department',
          populate: { path: 'department', select: 'name code' },
        },
        {
          path: 'destinationLab',
          select: 'name labCode department',
          populate: { path: 'department', select: 'name code' },
        },
        { path: 'requestedBy', select: 'name email role' },
        { path: 'approvedBy', select: 'name email' },
      ])
      .sort({ createdAt: -1 });

    // Filter by department if specified (for Chief Instructor/General Head)
    if (filters?.department) {
      loans = loans.filter((loan: any) => {
        const sourceLabDept =
          loan.sourceLab?.department?._id?.toString() ||
          loan.sourceLab?.department?.toString();
        const destLabDept =
          loan.destinationLab?.department?._id?.toString() ||
          loan.destinationLab?.department?.toString();
        return (
          sourceLabDept === filters.department ||
          destLabDept === filters.department
        );
      });
    }

    return loans;
  }

  // Get loan by ID
  async getLoanById(id: string): Promise<ILoan | null> {
    return Loan.findOne({ _id: id, isActive: true }).populate([
      {
        path: 'inventoryItem',
        select: 'name serialNumber lab department',
        populate: [
          { path: 'lab', select: 'name labCode' },
          { path: 'department', select: 'name code' },
        ],
      },
      {
        path: 'sourceLab',
        select: 'name labCode location department',
        populate: { path: 'department', select: 'name code' },
      },
      {
        path: 'destinationLab',
        select: 'name labCode location department',
        populate: { path: 'department', select: 'name code' },
      },
      { path: 'requestedBy', select: 'name email role phone' },
      { path: 'approvedBy', select: 'name email role' },
    ]);
  }

  // Approve loan
  async approveLoan(loanId: string, approvedBy: string): Promise<ILoan | null> {
    const loan = await Loan.findById(loanId);
    if (!loan) {
      throw new Error('Loan not found');
    }

    if (loan.status !== LoanStatus.PENDING) {
      throw new Error('Only pending loans can be approved');
    }

    // Update inventory available quantity
    await inventoryService.updateAvailableQuantity(
      loan.inventoryItem.toString(),
      -loan.quantity
    );

    loan.status = LoanStatus.ACTIVE;
    loan.approvedBy = new mongoose.Types.ObjectId(approvedBy);
    await loan.save();

    return loan.populate([
      {
        path: 'inventoryItem',
        select: 'name serialNumber',
      },
      { path: 'sourceLab', select: 'name labCode' },
      { path: 'destinationLab', select: 'name labCode' },
      { path: 'requestedBy', select: 'name email' },
      { path: 'approvedBy', select: 'name email' },
    ]);
  }

  // Reject loan
  async rejectLoan(loanId: string): Promise<ILoan | null> {
    const loan = await Loan.findById(loanId);
    if (!loan) {
      throw new Error('Loan not found');
    }

    if (loan.status !== LoanStatus.PENDING) {
      throw new Error('Only pending loans can be rejected');
    }

    loan.status = LoanStatus.REJECTED;
    await loan.save();

    return loan.populate([
      { path: 'inventoryItem', select: 'name serialNumber' },
      { path: 'sourceLab', select: 'name labCode' },
      { path: 'destinationLab', select: 'name labCode' },
      { path: 'requestedBy', select: 'name email' },
    ]);
  }

  // Return loan
  async returnLoan(
    loanId: string,
    returnData: {
      returnNotes?: string;
      returnCondition?: string;
      actualReturnDate?: Date;
    }
  ): Promise<ILoan | null> {
    const loan = await Loan.findById(loanId);
    if (!loan) {
      throw new Error('Loan not found');
    }

    console.log('=== RETURN LOAN DEBUG ===');
    console.log('Loan Status:', loan.status);
    console.log('LoanStatus.APPROVED:', LoanStatus.APPROVED);
    console.log('LoanStatus.ACTIVE:', LoanStatus.ACTIVE);
    console.log('LoanStatus.OVERDUE:', LoanStatus.OVERDUE);

    if (
      loan.status !== LoanStatus.APPROVED &&
      loan.status !== LoanStatus.ACTIVE &&
      loan.status !== LoanStatus.OVERDUE
    ) {
      throw new Error(
        `Cannot return loan with status "${loan.status}". Only approved, active, or overdue loans can be returned`
      );
    }

    // Update inventory available quantity
    await inventoryService.updateAvailableQuantity(
      loan.inventoryItem.toString(),
      loan.quantity
    );

    loan.status = LoanStatus.RETURNED;
    loan.actualReturnDate = returnData.actualReturnDate || new Date();
    loan.returnNotes = returnData.returnNotes;
    loan.returnCondition = returnData.returnCondition;
    await loan.save();

    return loan.populate([
      { path: 'inventoryItem', select: 'name itemName serialNumber' },
      { path: 'sourceLab', select: 'name labCode' },
      { path: 'destinationLab', select: 'name labCode' },
      { path: 'requestedBy', select: 'name email' },
      { path: 'approvedBy', select: 'name email' },
    ]);
  }

  // Check and update overdue loans
  async checkOverdueLoans(): Promise<void> {
    const now = new Date();
    await Loan.updateMany(
      {
        status: LoanStatus.ACTIVE,
        expectedReturnDate: { $lt: now },
      },
      {
        status: LoanStatus.OVERDUE,
      }
    );
  }

  // Get loans by lab
  async getLoansByLab(labId: string): Promise<ILoan[]> {
    return Loan.find({ lab: labId, isActive: true })
      .populate([
        { path: 'inventoryItem', select: 'name serialNumber' },
        { path: 'requestedBy', select: 'name email' },
        { path: 'approvedBy', select: 'name email' },
      ])
      .sort({ createdAt: -1 });
  }

  // Get active loans by user
  async getActiveLoansByUser(userId: string): Promise<ILoan[]> {
    return Loan.find({
      requestedBy: userId,
      status: {
        $in: [
          LoanStatus.PENDING,
          LoanStatus.APPROVED,
          LoanStatus.ACTIVE,
          LoanStatus.OVERDUE,
        ],
      },
      isActive: true,
    })
      .populate([
        { path: 'inventoryItem', select: 'name serialNumber' },
        {
          path: 'sourceLab',
          select: 'name labCode department',
          populate: { path: 'department', select: 'name code' },
        },
        {
          path: 'destinationLab',
          select: 'name labCode department',
          populate: { path: 'department', select: 'name code' },
        },
      ])
      .sort({ expectedReturnDate: 1 });
  }

  // Get all loans by user (including returned/rejected)
  async getAllLoansByUser(userId: string): Promise<ILoan[]> {
    return Loan.find({
      requestedBy: userId,
      isActive: true,
    })
      .populate([
        { path: 'inventoryItem', select: 'name serialNumber' },
        {
          path: 'sourceLab',
          select: 'name labCode department',
          populate: { path: 'department', select: 'name code' },
        },
        {
          path: 'destinationLab',
          select: 'name labCode department',
          populate: { path: 'department', select: 'name code' },
        },
        { path: 'requestedBy', select: 'name email' },
        { path: 'approvedBy', select: 'name email' },
      ])
      .sort({ createdAt: -1 });
  }

  // Get loan statistics
  async getStatistics(labId?: string): Promise<any> {
    const query: any = { isActive: true };
    if (labId) {
      query.lab = labId;
    }

    const [totalLoans, pendingLoans, activeLoans, returnedLoans, overdueLoans] =
      await Promise.all([
        Loan.countDocuments(query),
        Loan.countDocuments({ ...query, status: LoanStatus.PENDING }),
        Loan.countDocuments({ ...query, status: LoanStatus.ACTIVE }),
        Loan.countDocuments({ ...query, status: LoanStatus.RETURNED }),
        Loan.countDocuments({ ...query, status: LoanStatus.OVERDUE }),
      ]);

    return {
      totalLoans,
      pendingLoans,
      activeLoans,
      returnedLoans,
      overdueLoans,
    };
  }
}

export const loanService = new LoanService();
