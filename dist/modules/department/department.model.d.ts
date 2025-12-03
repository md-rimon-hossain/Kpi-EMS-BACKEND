import mongoose, { Document } from 'mongoose';
export interface IDepartment extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    code: string;
    chiefInstructor?: mongoose.Types.ObjectId;
    description?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Department: mongoose.Model<IDepartment, {}, {}, {}, mongoose.Document<unknown, {}, IDepartment, {}, {}> & IDepartment & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=department.model.d.ts.map