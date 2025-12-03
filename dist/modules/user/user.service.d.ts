import { UserRole, IUser } from './user.model';
export declare class UserService {
    createUser(data: {
        name: string;
        email: string;
        password: string;
        role: UserRole;
        department?: string;
        phone?: string;
        gmailVerified?: boolean;
    }, imageBuffer?: Buffer): Promise<IUser>;
    getAllUsers(filters: {
        role?: UserRole;
        department?: string;
        isActive?: boolean;
    }): Promise<IUser[]>;
    getUserById(id: string): Promise<IUser>;
    updateUser(id: string, data: {
        name?: string;
        email?: string;
        role?: UserRole;
        department?: string;
        phone?: string;
        isActive?: boolean;
    }, imageBuffer?: Buffer): Promise<IUser>;
    deleteUser(id: string): Promise<void>;
    updateLeaveBalance(userId: string, amount: number): Promise<IUser>;
    getUsersByDepartment(departmentId: string): Promise<IUser[]>;
    verifyEmail(token: string): Promise<IUser>;
    resendVerificationEmail(userId: string): Promise<void>;
    sendGmailVerificationCode(email: string): Promise<{
        expiresIn: number;
    }>;
    verifyGmailCode(email: string, code: string): Promise<boolean>;
    private verifiedGmails;
    private markGmailAsVerified;
    private isGmailVerified;
    private cleanupVerifiedGmails;
}
//# sourceMappingURL=user.service.d.ts.map