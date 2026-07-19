import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import AuthLayout from "../../components/auth/AuthLayout";
import ForgotPasswordForm from "../../components/auth/ForgotPasswordForm";

import authService from "../../services/authService";

const ForgotPassword = () => {
    const [loading, setLoading] = useState(false);

    const handleForgotPassword = async (data) => {
        try {
            setLoading(true);

            await authService.forgotPassword(data);

            toast.success("Password reset link sent successfully.");
        } catch (error) {
            toast.error(error?.message || error?.Message || "Failed to send reset link.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout title="Forgot Password">
            <ForgotPasswordForm
                onSubmit={handleForgotPassword}
                loading={loading}
            />

            <div className="text-center mt-3">
                <Link to="/login">
                    Back to Login
                </Link>
            </div>
        </AuthLayout>
    );
};

export default ForgotPassword;