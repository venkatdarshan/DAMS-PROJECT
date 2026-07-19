import React from "react";
import { useForm } from "react-hook-form";

const ForgotPasswordForm = ({ onSubmit, loading }) => {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm();

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-3">
                <label className="form-label">Email Address</label>

                <input
                    type="email"
                    className="form-control"
                    placeholder="Enter your registered email"
                    {...register("email", {
                        required: "Email is required",
                        pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "Invalid email address"
                        }
                    })}
                />

                <small className="text-danger">
                    {errors.email?.message}
                </small>
            </div>

            <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
            >
                {loading ? "Sending..." : "Send Reset Link"}
            </button>
        </form>
    );
};

export default ForgotPasswordForm;