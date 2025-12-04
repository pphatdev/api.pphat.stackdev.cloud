export interface User {
    id: number;
    email: string;
    password: string;
    name: string;
    created_at: Date;
    updated_at: Date;
}

export interface UserResponse {
    id: number;
    email: string;
    name: string;
    created_at: Date;
    updated_at: Date;
}

export interface CreateUserDTO {
    email: string;
    password: string;
    name: string;
}

export interface UpdateUserDTO {
    email?: string;
    password?: string;
    name?: string;
}

export interface LoginDTO {
    email: string;
    password: string;
}

export interface TokenPayload {
    userId: number;
    email: string;
}

export interface AuthResponse {
    user: UserResponse;
    accessToken: string;
    refreshToken: string;
}

export interface RefreshToken {
    id: number;
    user_id: number;
    token: string;
    expires_at: Date;
    created_at: Date;
}
