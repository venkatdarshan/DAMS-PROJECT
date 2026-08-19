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
            console.error("Forgot Password Error:", error);

            let errorMessage = "Something went wrong sending the reset link. Please try again.";

            // Handle connection / network failure
            if (
                error?.code === "ERR_NETWORK" ||
                error?.message === "Network Error" ||
                (!error?.response && error?.name === "AxiosError")
            ) {
                errorMessage = "Can't reach the server. Check your connection.";
            } else if (typeof error === "string") {
                errorMessage = error;
            } else if (error?.Message) {
                errorMessage = error.Message;
            } else if (error?.message) {
                errorMessage = error.message;
            } else if (error?.title) {
                errorMessage = error.title;
            }

            toast.error(errorMessage);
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