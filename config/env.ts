import { load } from "std/dotenv";

const env = await load();

export const config = {
    database: {
        hostname: env["DB_HOST"] || "localhost",
        port: parseInt(env["DB_PORT"] || "5432"),
        database: env["DB_NAME"] || "stackdev",
        user: env["DB_USER"] || "postgres",
        password: env["DB_PASSWORD"] || "postgres",
        tls: {
            enabled: false,
            enforce: false,
            caCertificates: [],
        },
    },
    jwt: {
        accessSecret: env["JWT_ACCESS_SECRET"] || "your-access-secret-key-change-in-production",
        refreshSecret: env["JWT_REFRESH_SECRET"] || "your-refresh-secret-key-change-in-production",
        accessExpiresIn: 15 * 60, // 15 minutes
        refreshExpiresIn: 7 * 24 * 60 * 60, // 7 days
    },
    server: {
        port: parseInt(env["PORT"] || "3000"),
    },
};
