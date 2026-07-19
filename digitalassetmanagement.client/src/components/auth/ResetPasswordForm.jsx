import React from "react";
import { useForm } from "react-hook-form";

const ResetPasswordForm = ({ onSubmit, loading, defaultToken }) => {
    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm({
        defaultValues: {
            token: defaultToken || ""
        }
    });

    React.useEffect(() => {
        if (defaultToken) {
            setValue("token", defaultToken);
        }
    }, [defaultToken, setValue]);

    const password = watch("newPassword");

    return (
        <form onSubmit={handleSubmit(onSubmit)}>

            <div className="mb-3">
                <label className="form-label">
                    OTP Code / Reset Token
                </label>

                <input
                    type="text"
                    className="form-control"
                    placeholder="Enter 6-digit OTP Code"
                    {...register("token", {
                        required: "OTP Code / Reset Token is required",
                    })}
                />

                <small className="text-danger">
                    {errors.token?.message}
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
                {loading ? "Resetting..." : "Reset Password"}
            </button>

        </form>
    );
};

export default ResetPasswordForm;