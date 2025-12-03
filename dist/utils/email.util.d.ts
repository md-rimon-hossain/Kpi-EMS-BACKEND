export declare const sendEmail: (to: string, subject: string, html: string) => Promise<void>;
export declare const sendPasswordResetEmail: (to: string, resetToken: string) => Promise<void>;
export declare const sendLeaveNotification: (to: string, subject: string, message: string) => Promise<void>;
export declare const sendVacationApprovalEmail: (to: string, employeeName: string, vacationType: string, startDate: Date, endDate: Date, workingDays: number, approvedBy: string) => Promise<void>;
export declare const sendVacationRejectionEmail: (to: string, employeeName: string, vacationType: string, rejectedBy: string, remarks?: string) => Promise<void>;
export declare const sendEmailVerification: (to: string, verificationToken: string, userName: string) => Promise<void>;
export declare const sendGmailVerificationCode: (to: string, verificationCode: string) => Promise<void>;
//# sourceMappingURL=email.util.d.ts.map