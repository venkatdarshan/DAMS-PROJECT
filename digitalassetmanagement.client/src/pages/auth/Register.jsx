import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import AuthLayout from "../../components/auth/AuthLayout";
import RegisterForm from "../../components/auth/RegisterForm";
import { useAuth } from "../../context/AuthContext";

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [loading, setLoading] = useState(false);

    const handleRegister = async (data) => {
        try {
            setLoading(true);

            const registerData = {
                fullName: data.fullName,
                username: data.username,
                email: data.email,
                password: data.password,
            };

            await register(registerData);

            toast.success("Registration Successful");

            navigate("/login");
        } catch (error) {
            toast.error(error?.message || error?.Message || "Registration Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout title="Create Account">
            <RegisterForm
                onSubmit={handleRegister}
                loading={loading}
            />

            <div className="text-center mt-3">
                Already have an account?
                <Link to="/login" className="ms-2">
                    Login
                </Link>
            </div>
        </AuthLayout>
    );
};

export default Register;