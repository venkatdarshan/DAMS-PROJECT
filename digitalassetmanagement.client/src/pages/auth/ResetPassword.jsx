import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import AuthLayout from "../../components/auth/AuthLayout";
import ResetPasswordForm from "../../components/auth/ResetPasswordForm";

import authService from "../../services/authService";

const ResetPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const tokenFromUrl = searchParams.get("token") || "";

    const [loading, setLoading] = useState(false);

    const handleResetPassword = async (data) => {
        try {
            setLoading(true);

            await authService.resetPassword({
                token: data.token,
                newPassword: data.newPassword,
            });

            toast.success("Password reset successfully.");

            navigate("/login");
        } catch (error) {
            toast.error(error?.message || error?.Message || "Password reset failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout title="Reset Password">

            <ResetPasswordForm
                onSubmit={handleResetPassword}
                loading={loading}
                defaultToken={tokenFromUrl}
            />

            <div className="text-center mt-3">
                <Link to="/login">
                    Back to Login
                </Link>
            </div>

        </AuthLayout>
    );
};

export default ResetPassword;