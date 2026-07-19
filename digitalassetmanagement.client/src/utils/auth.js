// src/utils/auth.js

const TOKEN_KEY = "token";
const USER_KEY = "user";

// Save Token
export const setToken = (token) => {
    localStorage.setItem(TOKEN_KEY, token);
};

// Get Token
export const getToken = () => {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
};

// Remove Token
export const removeToken = () => {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
};

// Save User
export const setUser = (user) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
};

// Get User
export const getUser = () => {
    const user = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
};

// Remove User
export const removeUser = () => {
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(USER_KEY);
};

// Check Authentication
export const isAuthenticated = () => {
    return !!getToken();
};

// Logout
export const logout = () => {
    removeToken();
    removeUser();
};

const auth = {
    setToken,
    getToken,
    removeToken,
    setUser,
    getUser,
    removeUser,
    isAuthenticated,
    logout,
};

export default auth;