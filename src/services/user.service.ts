import { db } from "../models/db.ts";
import { hashPassword } from "../utils/password.ts";
import { NotFoundError, ConflictError } from "../utils/error.ts";
import type {
    User,
    UserResponse,
    CreateUserDTO,
    UpdateUserDTO,
} from "../interfaces/user.ts";

export class UserService {
    // Helper to exclude password from user object
    private excludePassword(user: User): UserResponse {
        const { password: _password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    } async getAllUsers(): Promise<UserResponse[]> {
        const result = await db.query(
            "SELECT id, email, name, created_at, updated_at FROM users ORDER BY id ASC"
        );
        return result.rows as UserResponse[];
    }

    async getUserById(id: number): Promise<UserResponse> {
        const result = await db.query(
            "SELECT id, email, name, created_at, updated_at FROM users WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            throw new NotFoundError(`User with id ${id} not found`);
        }

        return result.rows[0] as UserResponse;
    }

    async getUserByEmail(email: string): Promise<User | null> {
        const result = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );

        if (result.rows.length === 0) {
            return null;
        }

        return result.rows[0] as User;
    }

    async createUser(data: CreateUserDTO): Promise<UserResponse> {
        // Check if user already exists
        const existingUser = await this.getUserByEmail(data.email);
        if (existingUser) {
            throw new ConflictError("User with this email already exists");
        }

        // Hash password
        const hashedPassword = await hashPassword(data.password);

        // Insert user
        const result = await db.query(
            `INSERT INTO users (email, password, name)
                VALUES ($1, $2, $3)
                RETURNING id, email, name, created_at, updated_at`,
            [data.email, hashedPassword, data.name]
        );

        return result.rows[0] as UserResponse;
    }

    async updateUser(id: number, data: UpdateUserDTO): Promise<UserResponse> {
        // Check if user exists
        await this.getUserById(id);

        const updates: string[] = [];
        const values: unknown[] = [];
        let paramIndex = 1;

        if (data.email) {
            // Check if email is already taken by another user
            const existingUser = await this.getUserByEmail(data.email);
            if (existingUser && existingUser.id !== id) {
                throw new ConflictError("Email is already taken");
            }
            updates.push(`email = $${paramIndex++}`);
            values.push(data.email);
        }

        if (data.name) {
            updates.push(`name = $${paramIndex++}`);
            values.push(data.name);
        }

        if (data.password) {
            const hashedPassword = await hashPassword(data.password);
            updates.push(`password = $${paramIndex++}`);
            values.push(hashedPassword);
        }

        if (updates.length === 0) {
            return await this.getUserById(id);
        }

        updates.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(id);

        const result = await db.query(
            `UPDATE users 
       SET ${updates.join(", ")} 
       WHERE id = $${paramIndex}
       RETURNING id, email, name, created_at, updated_at`,
            values
        );

        return result.rows[0] as UserResponse;
    }

    async deleteUser(id: number): Promise<void> {
        const result = await db.query("DELETE FROM users WHERE id = $1", [id]);

        if (result.rowCount === 0) {
            throw new NotFoundError(`User with id ${id} not found`);
        }
    }
}
