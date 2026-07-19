import * as authApi from "../api/authApi";

// =============================
// Login
// =============================
export const login = async (loginData) => {
    const response = await authApi.login(loginData);

    if (response?.token) {
        localStorage.setItem("token", response.token);

        localStorage.setItem(
            "user",
            JSON.stringify({
                userId: response.userId,
                fullName: response.fullName,
                email: response.email,
                role: response.role,
            })
        );
    }

    return response;
};

// =============================
// Register
// =============================
export const register = async (registerData) => {
    return await authApi.register(registerData);
};

// =============================
// Forgot Password
// =============================
export const forgotPassword = async (emailData) => {
    return await authApi.forgotPassword(emailData);
};

// =============================
// Reset Password
// =============================
export const resetPassword = async (resetData) => {
    return await authApi.resetPassword(resetData);
};

// =============================
// Change Password
// =============================
export const changePassword = async (passwordData) => {
    return await authApi.changePassword(passwordData);
};

// =============================
// Logout
// =============================
export const logout = () => {
    authApi.logout();
};

// =============================
// Get Current User
// =============================
export const getCurrentUser = () => {
    const user = localStorage.getItem("user");

    return user ? JSON.parse(user) : null;
};

// =============================
// Get Token
// =============================
export const getToken = () => {
    return localStorage.getItem("token");
};

// =============================
// Check Authentication
// =============================
export const isAuthenticated = () => {
    return !!localStorage.getItem("token");
};

// =============================
// Google Login
// =============================
export const googleLogin = async (googleData) => {
    const response = await authApi.googleLogin(googleData);

    if (response?.token) {
        localStorage.setItem("token", response.token);

        localStorage.setItem(
            "user",
            JSON.stringify({
                userId: response.userId,
                fullName: response.fullName,
                email: response.email,
                role: response.role,
            })
        );
    }

    return response;
};

const authService = {
    login,
    register,
    forgotPassword,
    resetPassword,
    changePassword,
    logout,
    getCurrentUser,
    getToken,
    isAuthenticated,
    googleLogin,
};

export default authService;