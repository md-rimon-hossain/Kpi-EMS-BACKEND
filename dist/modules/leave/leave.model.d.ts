import mongoose, { Document } from 'mongoose';
export declare enum LeaveStatus {
    PENDING = "pending",
    APPROVED_BY_CHIEF = "approved_by_chief",
    APPROVED = "approved",
    REJECTED = "rejected"
}
export declare enum LeaveType {
    CASUAL = "casual",
    SICK = "sick",
    ANNUAL = "annual",
    MATERNITY = "maternity",
    PATERNITY = "paternity",
    OTHER = "other"
}
export interface ILeave extends Document {
    _id: mongoose.Types.ObjectId;
    employee: mongoose.Types.ObjectId;
    department: mongoose.Types.ObjectId;
    leaveType: LeaveType;
    startDate: Date;
    endDate: Date;
    totalDays: number;
    workingDays: number;
    reason: string;
    status: LeaveStatus;
    isRewardLeave: boolean;
    reviewedByChief?: mongoose.Types.ObjectId;
    chiefRemarks?: string;
    chiefReviewDate?: Date;
    reviewedByPrincipal?: mongoose.Types.ObjectId;
    principalRemarks?: string;
    principalReviewDate?: Date;
    isExtension: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Leave: mongoose.Model<ILeave, {}, {}, {}, mongoose.Document<unknown, {}, ILeave, {}, {}> & ILeave & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=leave.model.d.ts.map