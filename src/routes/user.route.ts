import { Hono } from "hono";
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    getCurrentUser,
} from "../controllers/user.controller.ts";
import { authMiddleware } from "../middlewares/auth.middleware.ts";

export const userRoutes = new Hono()
    // Public routes
    .post("/", createUser)

    // Protected routes
    .get("/me", authMiddleware, getCurrentUser)
    .get("/", authMiddleware, getAllUsers)
    .get("/:id", authMiddleware, getUserById)
    .put("/:id", authMiddleware, updateUser)
    .delete("/:id", authMiddleware, deleteUser);
