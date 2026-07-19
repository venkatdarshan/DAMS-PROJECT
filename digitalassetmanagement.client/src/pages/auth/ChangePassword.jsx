import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import AuthLayout from "../../components/auth/AuthLayout";
import ChangePasswordForm from "../../components/auth/ChangePasswordForm";

import authService from "../../services/authService";

const ChangePassword = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const handleChangePassword = async (data) => {
        try {
            setLoading(true);

            await authService.changePassword({
                currentPassword: data.currentPassword,
                newPassword: data.newPassword,
            });

            toast.success("Password changed successfully.");

            navigate("/dashboard");
        } catch (error) {
            toast.error(error?.message || error?.Message || "Failed to change password.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout title="Change Password">

            <ChangePasswordForm
                onSubmit={handleChangePassword}
                loading={loading}
            />

        </AuthLayout>
    );
};

export default ChangePassword;