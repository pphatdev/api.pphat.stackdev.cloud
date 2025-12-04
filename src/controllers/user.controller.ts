import type { Context } from "hono";
import { UserService } from "../services/user.service.ts";
import {
    createUserSchema,
    updateUserSchema,
} from "../utils/validator.ts";
import {
    NotFoundError,
    ConflictError,
    BadRequestError,
    isZodError,
} from "../utils/error.ts";

const userService = new UserService();

export async function getAllUsers(c: Context) {
    try {
        const users = await userService.getAllUsers();
        return c.json(users, 200);
    } catch (error) {
        console.error("Get all users error:", error);
        return c.json({ error: "Failed to fetch users" }, 500);
    }
}

export async function getUserById(c: Context) {
    try {
        const id = parseInt(c.req.param("id"));

        if (isNaN(id)) {
            throw new BadRequestError("Invalid user ID");
        }

        const user = await userService.getUserById(id);
        return c.json(user, 200);
    } catch (error) {
        if (error instanceof NotFoundError) {
            return c.json({ error: error.message }, 404);
        }
        if (error instanceof BadRequestError) {
            return c.json({ error: error.message }, 400);
        }
        console.error("Get user by id error:", error);
        return c.json({ error: "Failed to fetch user" }, 500);
    }
}

export async function createUser(c: Context) {
    try {
        const body = await c.req.json();

        // Validate request body
        const validatedData = createUserSchema.parse(body);

        // Create user
        const user = await userService.createUser(validatedData);

        return c.json(user, 201);
    } catch (error: unknown) {
        if (error instanceof ConflictError) {
            return c.json({ error: error.message }, 409);
        }
        if (isZodError(error)) {
            return c.json({ error: "Validation error", details: error.errors }, 400);
        }
        console.error("Create user error:", error);
        return c.json({ error: "Failed to create user" }, 500);
    }
}

export async function updateUser(c: Context) {
    try {
        const id = parseInt(c.req.param("id"));

        if (isNaN(id)) {
            throw new BadRequestError("Invalid user ID");
        }

        const body = await c.req.json();

        // Validate request body
        const validatedData = updateUserSchema.parse(body);

        // Update user
        const user = await userService.updateUser(id, validatedData);

        return c.json(user, 200);
    } catch (error: unknown) {
        if (error instanceof NotFoundError) {
            return c.json({ error: error.message }, 404);
        }
        if (error instanceof ConflictError) {
            return c.json({ error: error.message }, 409);
        }
        if (error instanceof BadRequestError) {
            return c.json({ error: error.message }, 400);
        }
        if (isZodError(error)) {
            return c.json({ error: "Validation error", details: error.errors }, 400);
        }
        console.error("Update user error:", error);
        return c.json({ error: "Failed to update user" }, 500);
    }
}

export async function deleteUser(c: Context) {
    try {
        const id = parseInt(c.req.param("id"));

        if (isNaN(id)) {
            throw new BadRequestError("Invalid user ID");
        }

        await userService.deleteUser(id);

        return c.json({ message: "User deleted successfully" }, 200);
    } catch (error) {
        if (error instanceof NotFoundError) {
            return c.json({ error: error.message }, 404);
        }
        if (error instanceof BadRequestError) {
            return c.json({ error: error.message }, 400);
        }
        console.error("Delete user error:", error);
        return c.json({ error: "Failed to delete user" }, 500);
    }
}

export async function getCurrentUser(c: Context) {
    try {
        const userId = c.get("userId");

        if (!userId) {
            throw new BadRequestError("User ID not found in context");
        }

        const user = await userService.getUserById(userId);
        return c.json(user, 200);
    } catch (error) {
        if (error instanceof NotFoundError) {
            return c.json({ error: error.message }, 404);
        }
        if (error instanceof BadRequestError) {
            return c.json({ error: error.message }, 400);
        }
        console.error("Get current user error:", error);
        return c.json({ error: "Failed to fetch user" }, 500);
    }
}
