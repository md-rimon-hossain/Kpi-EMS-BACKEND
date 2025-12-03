import mongoose, { Document } from 'mongoose';
export declare enum VacationStatus {
    PENDING = "pending",
    APPROVED_BY_CHIEF = "approved_by_chief",
    APPROVED = "approved",
    REJECTED = "rejected"
}
export declare enum VacationType {
    CASUAL = "casual",
    SICK = "sick",
    ANNUAL = "annual",
    MATERNITY = "maternity",
    PATERNITY = "paternity",
    OTHER = "other"
}
export interface IVacation extends Document {
    _id: mongoose.Types.ObjectId;
    employee: mongoose.Types.ObjectId;
    department: mongoose.Types.ObjectId;
    vacationType: VacationType;
    startDate: Date;
    endDate: Date;
    totalDays: number;
    workingDays: number;
    reason: string;
    status: VacationStatus;
    isRewardVacation: boolean;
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
export declare const Vacation: mongoose.Model<IVacation, {}, {}, {}, mongoose.Document<unknown, {}, IVacation, {}, {}> & IVacation & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=vacation.model.d.ts.map