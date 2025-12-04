import { Pool } from "postgres";
import { config } from "../../config/env.ts";

const pool = new Pool(config.database, 10);

export const db = {
    async query(text: string, params?: unknown[]) {
        const client = await pool.connect();
        try {
            const result = await client.queryObject(text, params);
            return result;
        } finally {
            client.release();
        }
    },

    async getClient() {
        return await pool.connect();
    },
};

// Initialize database tables
export async function initDatabase() {
    try {
        // Create users table
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                name VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create refresh_tokens table
        await db.query(`
            CREATE TABLE IF NOT EXISTS refresh_tokens (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                token TEXT NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create index on refresh_tokens
        await db.query(`
            CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id)
        `);

        await db.query(`
            CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token)
        `);

        console.log("✅ Database tables initialized successfully");
    } catch (error) {
        console.error("❌ Error initializing database:", error);
        throw error;
    }
}
