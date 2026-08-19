import api from "./api";

// ===============================
// Login
// ===============================
export const login = async (loginData) => {
    try {
        const response = await api.post("/Auth/login", loginData);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

// ===============================
// Register
// ===============================
export const register = async (registerData) => {
    try {
        const response = await api.post("/Auth/register", registerData);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

// ===============================
// Forgot Password
// ===============================
export const forgotPassword = async (emailData) => {
    try {
        const response = await api.post("/Auth/forgot-password", emailData);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

// ===============================
// Reset Password
// ===============================
export const resetPassword = async (resetData) => {
    try {
        const response = await api.post("/Auth/reset-password", resetData);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

// ===============================
// Change Password
// ===============================
export const changePassword = async (passwordData) => {
    try {
        const response = await api.post("/Auth/change-password", passwordData);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

// ===============================
// Logout
// ===============================
export const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
};

// ===============================
// Current User
// ===============================
export const getCurrentUser = () => {
    const user = localStorage.getItem("user");

    if (!user) return null;

    return JSON.parse(user);
};

// ===============================
// Token
// ===============================
export const getToken = () => {
    return localStorage.getItem("token");
};

// ===============================
// Google Login
// ===============================
export const googleLogin = async (googleData) => {
    try {
        const response = await api.post("/Auth/google-login", googleData);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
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
    googleLogin,
};

export default authService;