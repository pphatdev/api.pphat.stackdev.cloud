import { db } from "../models/db.ts";
import { verifyPassword } from "../utils/password.ts";
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
} from "../utils/jwt.ts";
import { UnauthorizedError } from "../utils/error.ts";
import type { LoginDTO, AuthResponse, TokenPayload } from "../interfaces/user.ts";
import { UserService } from "./user.service.ts";

export class AuthService {
    private userService = new UserService();

    async login(data: LoginDTO): Promise<AuthResponse> {
        // Get user by email
        const user = await this.userService.getUserByEmail(data.email);
        if (!user) {
            throw new UnauthorizedError("Invalid email or password");
        }

        // Verify password
        const isPasswordValid = await verifyPassword(data.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedError("Invalid email or password");
        }

        // Generate tokens
        const tokenPayload: TokenPayload = {
            userId: user.id,
            email: user.email,
        };

        const accessToken = await generateAccessToken(tokenPayload);
        const refreshToken = await generateRefreshToken(tokenPayload);

        // Store refresh token in database
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

        await db.query(
            "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)",
            [user.id, refreshToken, expiresAt]
        );

        // Get user without password
        const userResponse = await this.userService.getUserById(user.id);

        return {
            user: userResponse,
            accessToken,
            refreshToken,
        };
    }

    async logout(refreshToken: string): Promise<void> {
        // Delete refresh token from database
        await db.query("DELETE FROM refresh_tokens WHERE token = $1", [refreshToken]);
    }

    async logoutAll(userId: number): Promise<void> {
        // Delete all refresh tokens for the user
        await db.query("DELETE FROM refresh_tokens WHERE user_id = $1", [userId]);
    }

    async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
        // Verify refresh token
        let payload: TokenPayload;
        try {
            payload = await verifyRefreshToken(refreshToken);
        } catch (_error) {
            throw new UnauthorizedError("Invalid or expired refresh token");
        }        // Check if refresh token exists in database
        const result = await db.query(
            "SELECT * FROM refresh_tokens WHERE token = $1 AND user_id = $2",
            [refreshToken, payload.userId]
        );

        if (result.rows.length === 0) {
            throw new UnauthorizedError("Refresh token not found");
        }

        const tokenData = result.rows[0] as { expires_at: Date };

        // Check if token is expired
        if (new Date(tokenData.expires_at) < new Date()) {
            // Delete expired token
            await db.query("DELETE FROM refresh_tokens WHERE token = $1", [refreshToken]);
            throw new UnauthorizedError("Refresh token expired");
        }

        // Delete old refresh token
        await db.query("DELETE FROM refresh_tokens WHERE token = $1", [refreshToken]);

        // Generate new tokens
        const newAccessToken = await generateAccessToken(payload);
        const newRefreshToken = await generateRefreshToken(payload);

        // Store new refresh token
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await db.query(
            "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)",
            [payload.userId, newRefreshToken, expiresAt]
        );

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        };
    }
}
