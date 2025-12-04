import { create, verify, getNumericDate } from "djwt";
import { config } from "../../config/env.ts";
import type { TokenPayload } from "../interfaces/user.ts";

const encoder = new TextEncoder();
const accessKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(config.jwt.accessSecret),
    { name: "HMAC", hash: "SHA-256" },
    true,
    ["sign", "verify"]
);

const refreshKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(config.jwt.refreshSecret),
    { name: "HMAC", hash: "SHA-256" },
    true,
    ["sign", "verify"]
);

export async function generateAccessToken(payload: TokenPayload): Promise<string> {
    return await create(
        { alg: "HS256", typ: "JWT" },
        {
            ...payload,
            exp: getNumericDate(config.jwt.accessExpiresIn),
        },
        accessKey
    );
}

export async function generateRefreshToken(payload: TokenPayload): Promise<string> {
    return await create(
        { alg: "HS256", typ: "JWT" },
        {
            ...payload,
            exp: getNumericDate(config.jwt.refreshExpiresIn),
        },
        refreshKey
    );
}

export async function verifyAccessToken(token: string): Promise<TokenPayload> {
    try {
        const payload = await verify(token, accessKey);
        return {
            userId: payload.userId as number,
            email: payload.email as string,
        };
    } catch (_error) {
        throw new Error("Invalid or expired access token");
    }
} export async function verifyRefreshToken(token: string): Promise<TokenPayload> {
    try {
        const payload = await verify(token, refreshKey);
        return {
            userId: payload.userId as number,
            email: payload.email as string,
        };
    } catch (_error) {
        throw new Error("Invalid or expired refresh token");
    }
}