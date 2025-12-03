import { UserRole, IUser } from '../user/user.model';
export declare class AuthService {
    register(data: {
        name: string;
        email: string;
        password: string;
        role?: UserRole;
        department?: string;
        phone?: string;
    }): Promise<{
        user: IUser;
        accessToken: string;
        refreshToken: string;
    }>;
    login(email: string, password: string): Promise<{
        user: IUser;
        accessToken: string;
        refreshToken: string;
    }>;
    refreshToken(token: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    forgotPassword(email: string): Promise<void>;
    resetPassword(token: string, newPassword: string): Promise<void>;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
    logout(userId: string): Promise<void>;
}
//# sourceMappingURL=auth.service.d.ts.map