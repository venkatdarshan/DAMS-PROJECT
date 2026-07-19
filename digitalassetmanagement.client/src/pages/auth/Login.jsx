import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

const Login = () => {
    const navigate = useNavigate();
    const { login, googleLogin } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm();

    useEffect(() => {
        const handleMessage = async (event) => {
            if (event.origin !== window.location.origin) return;

            if (event.data && event.data.type === "GOOGLE_LOGIN_SUCCESS") {
                const { email } = event.data;
                setLoading(true);
                try {
                    await googleLogin({ idToken: `MOCK_GOOGLE_TOKEN_${email}` });
                    toast.success("Login with Google successful!");
                    navigate("/dashboard");
                } catch (error) {
                    toast.error(error?.message || "Mock Google Login failed.");
                } finally {
                    setLoading(false);
                }
            }
        };

        window.addEventListener("message", handleMessage);

        // Load the Google GIS client script dynamically if a real client ID is configured
        const clientID = process.env.REACT_APP_GOOGLE_CLIENT_ID;
        let script;
        if (clientID && clientID !== "YOUR_GOOGLE_CLIENT_ID") {
            script = document.createElement("script");
            script.src = "https://accounts.google.com/gsi/client";
            script.async = true;
            script.defer = true;
            script.onload = () => {
                if (window.google) {
                    window.google.accounts.id.initialize({
                        client_id: clientID,
                        callback: handleGoogleCredentialResponse,
                    });

                    window.google.accounts.id.renderButton(
                        document.getElementById("google-invisible-btn"),
                        { theme: "outline", size: "large" }
                    );
                }
            };
            document.body.appendChild(script);
        }

        return () => {
            window.removeEventListener("message", handleMessage);
            if (script && document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };
    }, []);

    const handleGoogleCredentialResponse = async (response) => {
        if (!response.credential) {
            toast.error("Google authentication failed. No token received.");
            return;
        }

        setLoading(true);
        try {
            await googleLogin({ idToken: response.credential });
            toast.success("Login successful!");
            navigate("/dashboard");
        } catch (error) {
            toast.error(error?.message || "Google login failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        const clientID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

        if (!clientID || clientID === "YOUR_GOOGLE_CLIENT_ID") {
            // Open the custom mock Google Sign-In popup page
            const width = 500;
            const height = 600;
            const left = window.screen.width / 2 - width / 2;
            const top = window.screen.height / 2 - height / 2;

            window.open(
                "/google-login.html",
                "Google Sign-In",
                `width=${width},height=${height},left=${left},top=${top}`
            );
            return;
        }

        // Find the native Google Sign-In button inside the hidden div and click it
        const googleBtnEl = document.getElementById("google-invisible-btn")?.querySelector("div[role=button]");
        if (googleBtnEl) {
            googleBtnEl.click();
        } else {
            toast.error("Google login is initializing. Please try again.");
        }
    };

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            await login(data);
            toast.success("Login successful!");
            navigate("/dashboard");
        } catch (error) {
            toast.error(error?.message || error?.Message || "Login failed. Check your credentials.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            {/* ── LEFT PANEL ── */}
            <div className="login-left">
                {/* Logo */}
                <div className="brand">
                    <div className="brand-icon">
                        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="4" y="8"  width="14" height="14" rx="3" fill="#1a5c38" />
                            <rect x="22" y="8"  width="14" height="14" rx="3" fill="#2e7d5a" opacity="0.8" />
                            <rect x="4" y="26" width="14" height="14" rx="3" fill="#2e7d5a" opacity="0.8" />
                            <rect x="22" y="26" width="14" height="14" rx="3" fill="#4caf82" opacity="0.6" />
                        </svg>
                    </div>
                    <div className="brand-text">
                        <span className="brand-name">DAMS</span>
                        <span className="brand-sub">Digital Asset Management System</span>
                    </div>
                </div>

                {/* Headline */}
                <div className="left-content">
                    <h1 className="welcome-title">Welcome Back!</h1>
                    <p className="welcome-sub">Sign in to your account</p>
                    <div className="title-divider" />
                    <p className="welcome-desc">
                        Manage, organize and share your<br />
                        digital assets efficiently and securely.
                    </p>
                </div>

                {/* Illustration */}
                <div className="illustration">
                    {/* Monitor */}
                    <div className="monitor">
                        <div className="monitor-screen">
                            <div className="screen-sidebar" />
                            <div className="screen-content">
                                <div className="screen-row" />
                                <div className="screen-row short" />
                                <div className="screen-thumb-row">
                                    <div className="screen-thumb img" />
                                    <div className="screen-thumb" />
                                    <div className="screen-thumb" />
                                </div>
                            </div>
                        </div>
                        <div className="monitor-stand" />
                        <div className="monitor-base" />
                    </div>
                    {/* Upload card */}
                    <div className="upload-card-illus">
                        <svg viewBox="0 0 60 60" fill="none">
                            <rect width="60" height="60" rx="10" fill="#1a5c38" />
                            <path d="M30 38V22M22 30l8-8 8 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M20 44h20" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
                        </svg>
                    </div>
                    {/* Plant decoration */}
                    <div className="plant-illus">🌱</div>
                </div>

                {/* Background blob */}
                <div className="left-blob" />
            </div>

            {/* ── RIGHT PANEL ── */}
            <div className="login-right">
                <div className="login-right-content">
                    <div className="login-card">

                        {/* Lock icon */}
                        <div className="card-icon-wrap">
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M17 10V7a5 5 0 00-10 0v3" stroke="#1a5c38" strokeWidth="2" strokeLinecap="round" />
                                <rect x="5" y="10" width="14" height="11" rx="2" fill="#e8f5ee" stroke="#1a5c38" strokeWidth="2" />
                                <circle cx="12" cy="15.5" r="1.5" fill="#1a5c38" />
                            </svg>
                        </div>

                        <h2 className="card-title">Login</h2>
                        <p className="card-subtitle">Enter your credentials to access your account</p>

                        <form onSubmit={handleSubmit(onSubmit)} noValidate>

                            {/* Email */}
                            <div className="field-group">
                                <label className="field-label">Email Address</label>
                                <div className={`input-wrap ${errors.email ? "error" : ""}`}>
                                    <span className="input-icon">
                                        <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        autoComplete="email"
                                        {...register("email", {
                                            required: "Email is required",
                                            pattern: {
                                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                                message: "Enter a valid email",
                                            },
                                        })}
                                    />
                                </div>
                                {errors.email && (
                                    <span className="field-error">{errors.email.message}</span>
                                )}
                            </div>

                            {/* Password */}
                            <div className="field-group">
                                <label className="field-label">Password</label>
                                <div className={`input-wrap ${errors.password ? "error" : ""}`}>
                                    <span className="input-icon">
                                        <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <rect x="4" y="9" width="12" height="9" rx="2" stroke="#9ca3af" strokeWidth="1.5" />
                                            <path d="M7 9V7a3 3 0 016 0v2" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" />
                                            <circle cx="10" cy="13.5" r="1" fill="#9ca3af" />
                                        </svg>
                                    </span>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        {...register("password", {
                                            required: "Password is required",
                                            minLength: {
                                                value: 6,
                                                message: "Password must be at least 6 characters",
                                            },
                                        })}
                                    />
                                    <button
                                        type="button"
                                        className="toggle-pw"
                                        onClick={() => setShowPassword((p) => !p)}
                                        tabIndex={-1}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? (
                                            /* eye-off */
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
                                            </svg>
                                        ) : (
                                            /* eye */
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="#9ca3af" strokeWidth="2" />
                                                <circle cx="12" cy="12" r="3" stroke="#9ca3af" strokeWidth="2" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <span className="field-error">{errors.password.message}</span>
                                )}
                            </div>

                            {/* Remember me + Forgot password */}
                            <div className="form-row-space">
                                <label className="remember-label">
                                    <input
                                        type="checkbox"
                                        className="remember-checkbox"
                                        {...register("rememberMe")}
                                    />
                                    <span className="remember-text">Remember me</span>
                                </label>
                                <Link to="/forgot-password" className="forgot-link">
                                    Forgot Password?
                                </Link>
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                className="login-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <span className="btn-spinner" />
                                ) : (
                                    "Login"
                                )}
                            </button>

                        </form>

                        {/* Divider */}
                        <div className="divider">
                            <div className="divider-line"></div>
                            <span className="divider-text">OR</span>
                            <div className="divider-line"></div>
                        </div>

                        {/* Google button */}
                        <button type="button" className="google-btn" onClick={handleGoogleLogin}>
                            <svg className="google-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                            </svg>
                            Login with Google
                        </button>

                        {/* Invisible container for official Google One-Tap/Login iframe */}
                        <div id="google-invisible-btn" style={{ display: "none" }} />

                    </div>

                    {/* Register link */}
                    <p className="register-row">
                        Don't have an account?{" "}
                        <Link to="/register" className="register-link">
                            Register now
                        </Link>
                    </p>
                </div>
            </div>

        </div>
    );
};

export default Login;
