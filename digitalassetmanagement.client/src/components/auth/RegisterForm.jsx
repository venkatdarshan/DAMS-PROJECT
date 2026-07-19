import React from "react";
import { useForm } from "react-hook-form";

const RegisterForm = ({ onSubmit, loading }) => {
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm();

    const password = watch("password");

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Full Name"
                    {...register("fullName", {
                        required: "Full Name is required",
                    })}
                />
                <small className="text-danger">
                    {errors.fullName?.message}
                </small>
            </div>

            <div className="mb-3">
                <label className="form-label">Username</label>
                <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Username"
                    {...register("username", {
                        required: "Username is required",
                    })}
                />
                <small className="text-danger">
                    {errors.username?.message}
                </small>
            </div>

            <div className="mb-3">
                <label className="form-label">Email</label>
                <input
                    type="email"
                    className="form-control"
                    placeholder="Enter Email"
                    {...register("email", {
                        required: "Email is required",
                    })}
                />
                <small className="text-danger">
                    {errors.email?.message}
                </small>
            </div>

            <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                    type="password"
                    className="form-control"
                    placeholder="Enter Password"
                    {...register("password", {
                        required: "Password is required",
                        minLength: {
                            value: 6,
                            message: "Minimum 6 characters",
                        },
                    })}
                />
                <small className="text-danger">
                    {errors.password?.message}
                </small>
            </div>

            <div className="mb-3">
                <label className="form-label">Confirm Password</label>
                <input
                    type="password"
                    className="form-control"
                    placeholder="Confirm Password"
                    {...register("confirmPassword", {
                        required: "Confirm Password is required",
                        validate: (value) =>
                            value === password || "Passwords do not match",
                    })}
                />
                <small className="text-danger">
                    {errors.confirmPassword?.message}
                </small>
            </div>

            <button
                type="submit"
                className="btn btn-success w-100"
                disabled={loading}
            >
                {loading ? "Registering..." : "Register"}
            </button>
        </form>
    );
};

export default RegisterForm;