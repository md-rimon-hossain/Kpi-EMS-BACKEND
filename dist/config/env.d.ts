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
//# sourceMappingURL=env.d.ts.map