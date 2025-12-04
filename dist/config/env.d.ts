export declare const config: {
    env: string;
    port: number;
    mongodb: {
        uri: string;
    };
    jwt: {
        accessSecret: string;
        refreshSecret: string;
        accessExpiresIn: string | number;
        refreshExpiresIn: string | number;
    };
    email: {
        host: string;
        port: number;
        user: string;
        password: string;
        from: string;
    };
    superAdmin: {
        email: string;
        password: string;
    };
    frontend: {
        url: string;
    };
    cloudinary: {
        cloudName: string;
        apiKey: string;
        apiSecret: string;
    };
};
export declare const MONGODB_URI: string;
export declare const PORT: number;
export declare const JWT_ACCESS_SECRET: string;
export declare const JWT_REFRESH_SECRET: string;
export declare const FRONTEND_URL: string;
export declare const GEMINI_API_KEY: string;
//# sourceMappingURL=env.d.ts.map