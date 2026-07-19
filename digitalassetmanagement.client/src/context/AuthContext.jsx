import React, { createContext, useContext, useEffect, useState } from "react";

import authService from "../services/authService";
import {
    getToken,
    getUser,
    logout as clearAuth,
} from "../utils/auth";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load authentication data on app startup
    useEffect(() => {
        const storedToken = getToken();
        const storedUser = getUser();

        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(storedUser);
        }

        setLoading(false);
    }, []);

    // Login
    const login = async (loginData) => {
        const response = await authService.login(loginData);

        const storedToken = getToken();
        const storedUser = getUser();

        setToken(storedToken);
        setUser(storedUser);

        return response;
    };

    // Register
    const register = async (registerData) => {
        return await authService.register(registerData);
    };

    // Logout
    const logout = () => {
        clearAuth();

        setToken(null);
        setUser(null);
    };

    // Google Login
    const googleLogin = async (googleData) => {
        const response = await authService.googleLogin(googleData);

        const storedToken = getToken();
        const storedUser = getUser();

        setToken(storedToken);
        setUser(storedUser);

        return response;
    };

    // Refresh User
    const refreshUser = () => {
        const storedUser = getUser();
        setUser(storedUser);
    };

    const value = {
        user,
        token,
        loading,

        login,
        register,
        logout,
        refreshUser,
        googleLogin,

        isAuthenticated: !!token,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};

export default AuthContext;