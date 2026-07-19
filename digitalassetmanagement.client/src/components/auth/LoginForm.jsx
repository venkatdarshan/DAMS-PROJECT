import React from "react";
import { useForm } from "react-hook-form";

const LoginForm = ({ onSubmit, loading }) => {

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm();

    return (
        <form onSubmit={handleSubmit(onSubmit)}>

            <div className="mb-3">

                <label className="form-label">
                    Email
                </label>

                <input
                    type="email"
                    className="form-control"
                    placeholder="Enter Email"
                    {...register("email", {
                        required: "Email is required"
                    })}
                />

                <small className="text-danger">
                    {errors.email?.message}
                </small>

            </div>

            <div className="mb-3">

                <label className="form-label">
                    Password
                </label>

                <input
                    type="password"
                    className="form-control"
                    placeholder="Enter Password"
                    {...register("password", {
                        required: "Password is required"
                    })}
                />

                <small className="text-danger">
                    {errors.password?.message}
                </small>

            </div>

            <button
                className="btn btn-primary w-100"
                disabled={loading}
            >
                {loading ? "Signing In..." : "Login"}
            </button>

        </form>
    );
};

export default LoginForm;