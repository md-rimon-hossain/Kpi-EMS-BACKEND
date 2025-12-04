import mongoose, { Document } from 'mongoose';
export declare enum LoanStatus {
    PENDING = "pending",
    APPROVED = "approved",
    ACTIVE = "active",
    RETURNED = "returned",
    OVERDUE = "overdue",
    REJECTED = "rejected"
}
export interface ILoan extends Document {
    _id: mongoose.Types.ObjectId;
    loanCode: string;
    inventoryItem: mongoose.Types.ObjectId;
    sourceLab: mongoose.Types.ObjectId;
    destinationLab: mongoose.Types.ObjectId;
    requestedBy: mongoose.Types.ObjectId;
    approvedBy?: mongoose.Types.ObjectId;
    quantity: number;
    purpose: string;
    loanDate: Date;
    expectedReturnDate: Date;
    actualReturnDate?: Date;
    status: LoanStatus;
    notes?: string;
    returnNotes?: string;
    returnCondition?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Loan: mongoose.Model<ILoan, {}, {}, {}, mongoose.Document<unknown, {}, ILoan, {}, {}> & ILoan & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=loan.model.d.ts.map