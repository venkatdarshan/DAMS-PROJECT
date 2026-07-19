import { jwtDecode } from "jwt-decode";

// Decode Token
export const decodeToken = (token) => {
    try {
        return jwtDecode(token);
    } catch {
        return null;
    }
};

// Check Expiration
export const isTokenExpired = (token) => {
    const decoded = decodeToken(token);

    if (!decoded || !decoded.exp) return true;

    return decoded.exp * 1000 < Date.now();
};

// User Id
export const getUserId = (token) => {
    const decoded = decodeToken(token);
    return decoded?.sub ?? null;
};

// Username
export const getUsername = (token) => {
    const decoded = decodeToken(token);
    return decoded?.unique_name ?? null;
};

// Full Name
export const getFullName = (token) => {
    const decoded = decodeToken(token);
    return (
        decoded?.[
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"
        ] ?? null
    );
};

// Email
export const getEmail = (token) => {
    const decoded = decodeToken(token);
    return decoded?.email ?? null;
};

// Role
export const getRole = (token) => {
    const decoded = decodeToken(token);

    return (
        decoded?.[
            "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
        ] ?? null
    );
};

// Complete Payload
export const getPayload = (token) => {
    return decodeToken(token);
};

export default {
    decodeToken,
    isTokenExpired,
    getUserId,
    getUsername,
    getFullName,
    getEmail,
    getRole,
    getPayload,
};