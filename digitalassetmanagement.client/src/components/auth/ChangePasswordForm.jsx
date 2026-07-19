import React from "react";
import { useForm } from "react-hook-form";

const ChangePasswordForm = ({ onSubmit, loading }) => {
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm();

    const newPassword = watch("newPassword");

    return (
        <form onSubmit={handleSubmit(onSubmit)}>

            <div className="mb-3">
                <label className="form-label">
                    Current Password
                </label>

                <input
                    type="password"
                    className="form-control"
                    placeholder="Enter Current Password"
                    {...register("currentPassword", {
                        required: "Current Password is required",
                    })}
                />

                <small className="text-danger">
                    {errors.currentPassword?.message}
                </small>
            </div>

            <div className="mb-3">
                <label className="form-label">
                    New Password
                </label>

                <input
                    type="password"
                    className="form-control"
                    placeholder="Enter New Password"
                    {...register("newPassword", {
                        required: "New Password is required",
                        minLength: {
                            value: 6,
                            message: "Minimum 6 characters",
                        },
                    })}
                />

                <small className="text-danger">
                    {errors.newPassword?.message}
                </small>
            </div>

            <div className="mb-3">
                <label className="form-label">
                    Confirm Password
                </label>

                <input
                    type="password"
                    className="form-control"
                    placeholder="Confirm Password"
                    {...register("confirmPassword", {
                        required: "Confirm Password is required",
                        validate: value =>
                            value === newPassword || "Passwords do not match",
                    })}
                />

                <small className="text-danger">
                    {errors.confirmPassword?.message}
                </small>
            </div>

            <button
                type="submit"
                className="btn btn-warning w-100"
                disabled={loading}
            >
                {loading ? "Updating..." : "Change Password"}
            </button>

        </form>
    );
};

export default ChangePasswordForm;