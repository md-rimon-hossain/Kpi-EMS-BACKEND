export declare const generateVerificationCode: () => string;
export declare const storeVerificationCode: (email: string, code: string) => void;
export declare const verifyCode: (email: string, code: string) => boolean;
export declare const hasPendingCode: (email: string) => boolean;
export declare const getCodeTimeRemaining: (email: string) => number;
//# sourceMappingURL=verificationCode.util.d.ts.map