import mongoose, { Document } from 'mongoose';
export interface ILab extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    labCode: string;
    department: mongoose.Types.ObjectId;
    labIncharge?: mongoose.Types.ObjectId;
    location?: string;
    capacity?: number;
    description?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Lab: mongoose.Model<ILab, {}, {}, {}, mongoose.Document<unknown, {}, ILab, {}, {}> & ILab & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=lab.model.d.ts.map