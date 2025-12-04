import { Hono } from "hono";
import { login, logout, logoutAll, refreshToken } from "../controllers/auth.controller.ts";
import { authMiddleware } from "../middlewares/auth.middleware.ts";

export const authRoutes = new Hono()
    .post("/login", login)
    .post("/logout", logout)
    .post("/logout-all", authMiddleware, logoutAll)
    .post("/refresh", refreshToken);
