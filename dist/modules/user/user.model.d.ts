import mongoose, { Document } from 'mongoose';
export declare enum UserRole {
    SUPER_ADMIN = "super_admin",
    REGISTRAR_HEAD = "registrar_head",
    PRINCIPAL = "principal",
    VICE_PRINCIPAL = "vice_principal",
    GENERAL_HEAD = "general_head",
    GENERAL_SHAKHA = "general_shakha",
    CHIEF_INSTRUCTOR = "chief_instructor",
    INSTRUCTOR = "instructor",
    CRAFT_INSTRUCTOR = "craft_instructor",
    ASSISTANT_INSTRUCTOR = "assistant_instructor",
    OFFICE_STAFF = "office_staff",
    LAB_ASSISTANT = "lab_assistant",
    LIBRARY_STAFF = "library_staff",
    OTHER_EMPLOYEE = "other_employee"
}
export declare enum EmploymentStatus {
    FULL_TIME = "full_time",
    PART_TIME = "part_time",
    CONTRACT = "contract",
    TEMPORARY = "temporary",
    PERMANENT = "permanent"
}
export interface IUser extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    department?: mongoose.Types.ObjectId;
    phone?: string;
    profileImage?: string;
    profileImagePublicId?: string;
    jobTitle?: string;
    position?: string;
    departmentWorkArea?: string;
    employmentStatus?: EmploymentStatus;
    startDate?: Date;
    contractDocument?: string;
    jobDescription?: string;
    presentAddress?: string;
    permanentAddress?: string;
    nidNumber?: string;
    dateOfBirth?: Date;
    bloodGroup?: string;
    emergencyContact?: {
        name: string;
        relationship: string;
        phone: string;
    };
    vacationBalance: number;
    rewardVacationBalance: number;
    lastAnnualVacationReset: Date;
    lastRewardCheck: Date;
    joiningDate: Date;
    isActive: boolean;
    isEmailVerified: boolean;
    emailVerificationToken?: string;
    emailVerificationExpires?: Date;
    refreshToken?: string;
    resetPasswordToken?: string;
    resetPasswordExpires?: Date;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}
export declare const User: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=user.model.d.ts.map