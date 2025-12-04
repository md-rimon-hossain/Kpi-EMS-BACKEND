import { Loan, ILoan, LoanStatus } from './loan.model';
import { inventoryService } from '../inventory/inventory.service';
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

    const loanCode = await this.generateLoanCode();

    const loan = await Loan.create({
      ...loanData,
      loanCode,
      status: LoanStatus.PENDING,
    });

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
      { path: 'lab', select: 'name labCode' },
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
      { path: 'lab', select: 'name labCode' },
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

    if (loan.status !== LoanStatus.ACTIVE) {
      throw new Error('Only active loans can be returned');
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
      { path: 'inventoryItem', select: 'name serialNumber' },
      { path: 'lab', select: 'name labCode' },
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
          path: 'lab',
          select: 'name labCode department',
          populate: { path: 'department', select: 'name code' },
        },
      ])
      .sort({ expectedReturnDate: 1 });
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
