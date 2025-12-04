import type { Context } from "hono";
import { AuthService } from "../services/auth.service.ts";
import { loginSchema, refreshTokenSchema } from "../utils/validator.ts";
import {
    UnauthorizedError,
    BadRequestError,
    isZodError,
} from "../utils/error.ts";

const authService = new AuthService();

export async function login(c: Context) {
    try {
        const body = await c.req.json();

        // Validate request body
        const validatedData = loginSchema.parse(body);

        // Login user
        const result = await authService.login(validatedData);

        return c.json(result, 200);
    } catch (error: unknown) {
        if (error instanceof UnauthorizedError) {
            return c.json({ error: error.message }, 401);
        }
        if (isZodError(error)) {
            return c.json({ error: "Validation error", details: error.errors }, 400);
        }
        console.error("Login error:", error);
        return c.json({ error: "Failed to login" }, 500);
    }
}

export async function logout(c: Context) {
    try {
        const body = await c.req.json();
        const { refreshToken } = body;

        if (!refreshToken) {
            throw new BadRequestError("Refresh token is required");
        }

        await authService.logout(refreshToken);

        return c.json({ message: "Logged out successfully" }, 200);
    } catch (error) {
        if (error instanceof BadRequestError) {
            return c.json({ error: error.message }, 400);
        }
        console.error("Logout error:", error);
        return c.json({ error: "Failed to logout" }, 500);
    }
}

export async function logoutAll(c: Context) {
    try {
        const userId = c.get("userId");

        if (!userId) {
            throw new UnauthorizedError("Unauthorized");
        }

        await authService.logoutAll(userId);

        return c.json({ message: "Logged out from all devices successfully" }, 200);
    } catch (error) {
        if (error instanceof UnauthorizedError) {
            return c.json({ error: error.message }, 401);
        }
        console.error("Logout all error:", error);
        return c.json({ error: "Failed to logout from all devices" }, 500);
    }
}

export async function refreshToken(c: Context) {
    try {
        const body = await c.req.json();

        // Validate request body
        const validatedData = refreshTokenSchema.parse(body);

        // Refresh token
        const result = await authService.refreshAccessToken(validatedData.refreshToken);

        return c.json(result, 200);
    } catch (error: unknown) {
        if (error instanceof UnauthorizedError) {
            return c.json({ error: error.message }, 401);
        }
        if (isZodError(error)) {
            return c.json({ error: "Validation error", details: error.errors }, 400);
        }
        console.error("Refresh token error:", error);
        return c.json({ error: "Failed to refresh token" }, 500);
    }
}
