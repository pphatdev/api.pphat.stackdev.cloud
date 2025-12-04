import type { Context, Next } from "hono";
import { verifyAccessToken } from "../utils/jwt.ts";
import { UnauthorizedError } from "../utils/error.ts";

export async function authMiddleware(c: Context, next: Next) {
    try {
        const authHeader = c.req.header("Authorization");

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new UnauthorizedError("No token provided");
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        const payload = await verifyAccessToken(token);

        // Attach user info to context
        c.set("userId", payload.userId);
        c.set("userEmail", payload.email);

        await next();
    } catch (error) {
        if (error instanceof UnauthorizedError) {
            return c.json({ error: error.message }, 401);
        }
        return c.json({ error: "Invalid or expired token" }, 401);
    }
}
