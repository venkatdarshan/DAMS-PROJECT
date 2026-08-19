import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

const Login = () => {
    const navigate = useNavigate();
    const { login, googleLogin } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isDarkTheme, setIsDarkTheme] = useState(() => {
        return localStorage.getItem("dams_theme") === "dark";
    });

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm();

    // Handle Theme Toggle
    useEffect(() => {
        if (isDarkTheme) {
            document.body.classList.add("dark-theme");
            localStorage.setItem("dams_theme", "dark");
        } else {
            document.body.classList.remove("dark-theme");
            localStorage.setItem("dams_theme", "light");
        }
    }, [isDarkTheme]);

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
        <div className={`login-page ${isDarkTheme ? "dark-theme" : ""}`}>

            {/* ── AMBIENT PARTICLES ── */}
            <div className="login-particles" aria-hidden="true">
                <div className="login-particle p1" />
                <div className="login-particle p2" />
                <div className="login-particle p3" />
                <div className="login-particle p4" />
                <div className="login-particle p5" />
            </div>

            {/* ── LEFT PANEL (DARK PURPLE/BLUE + GREEN GRADIENT) ── */}
            <div className="login-left">

                {/* Thin Background Flowing Waves */}
                <div className="bg-wave-container" aria-hidden="true">
                    <svg className="bg-wave-svg" viewBox="0 0 1440 320" preserveAspectRatio="none">
                        <path
                            fill="none"
                            stroke="rgba(52, 211, 153, 0.12)"
                            strokeWidth="2"
                            d="M0,160C320,300,420,0,720,160C1020,320,1120,60,1440,200"
                        />
                        <path
                            fill="none"
                            stroke="rgba(167, 139, 250, 0.15)"
                            strokeWidth="1.5"
                            d="M0,100C320,240,520,20,820,180C1120,340,1220,100,1440,140"
                        />
                    </svg>
                </div>

                {/* Floating Decorative Icon Badges */}
                <div className="left-floating-decorations" aria-hidden="true">
                    {/* Floating Image Icon */}
                    <div className="floating-badge badge-image float-elem-1" title="Media Assets">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                        </svg>
                    </div>

                    {/* Floating Play Video Icon */}
                    <div className="floating-badge badge-play float-elem-2" title="Video Assets">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <polygon points="10 8 16 12 10 16 10 8" fill="#a78bfa" />
                        </svg>
                    </div>

                    {/* Ambient Glowing Dots */}
                    <div className="glowing-dot dot-1 float-elem-3" />
                    <div className="glowing-dot dot-2 float-elem-4" />
                    <div className="glowing-dot dot-3 float-elem-5" />
                </div>

                {/* DAMS Brand Logo */}
                <div className="brand">
                    <div className="brand-icon">
                        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="4" y="8" width="14" height="14" rx="3" fill="#34d399" />
                            <rect x="22" y="8" width="14" height="14" rx="3" fill="#818cf8" opacity="0.9" />
                            <rect x="4" y="26" width="14" height="14" rx="3" fill="#818cf8" opacity="0.9" />
                            <rect x="22" y="26" width="14" height="14" rx="3" fill="#34d399" opacity="0.7" />
                        </svg>
                    </div>
                    <div className="brand-text">
                        <span className="brand-name">DAMS</span>
                        <span className="brand-sub">Digital Asset Management System</span>
                    </div>
                </div>

                {/* Left Side Headline & Description */}
                <div className="left-content">
                    <h1 className="headline-text seq-item-1">Organize.</h1>
                    <h1 className="headline-text seq-item-2">Manage.</h1>
                    <h1 className="headline-text seq-item-3 accent-green">Optimize.</h1>
                    
                    <p className="welcome-desc seq-item-4">
                        Your digital assets,<br />
                        securely organized<br />
                        and easily accessible.
                    </p>
                </div>

                {/* Large Folder Illustration Bottom-Left */}
                <div className="large-folder-illustration">
                    <div className="folder-back-card card-pdf" />
                    <div className="folder-back-card card-img" />
                    <div className="folder-main-body">
                        <svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
                            {/* Folder Base Shadow & Body */}
                            <path
                                d="M10 35 C10 25 18 18 28 18 L85 18 C93 18 99 23 103 29 L112 42 L212 42 C222 42 230 50 230 60 L230 135 C230 145 222 152 212 152 L28 152 C18 152 10 145 10 135 Z"
                                fill="url(#folderGrad)"
                                filter="drop-shadow(0 12px 24px rgba(0,0,0,0.35))"
                            />
                            {/* Accent Line inside Folder */}
                            <rect x="35" y="70" width="70" height="8" rx="4" fill="rgba(255,255,255,0.4)" />
                            <rect x="35" y="90" width="110" height="8" rx="4" fill="rgba(255,255,255,0.25)" />
                            
                            <defs>
                                <linearGradient id="folderGrad" x1="10" y1="18" x2="230" y2="152" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#10b981" />
                                    <stop offset="100%" stopColor="#047857" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                </div>

                {/* Curved Section Boundary Wave Divider */}
                <div className="curved-boundary-shape" aria-hidden="true">
                    <svg viewBox="0 0 100 500" preserveAspectRatio="none">
                        <path d="M0,0 Q100,250 0,500 L100,500 L100,0 Z" fill="var(--dams-bg-right)" />
                    </svg>
                </div>

            </div>

            {/* ── RIGHT PANEL & LOGIN CARD ── */}
            <div className="login-right">

                {/* Top Right Theme Toggle */}
                <button
                    type="button"
                    className="theme-toggle-btn"
                    onClick={() => setIsDarkTheme((prev) => !prev)}
                    title={isDarkTheme ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    aria-label="Toggle Theme"
                >
                    {isDarkTheme ? (
                        /* Sun Icon */
                        <svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round">
                            <circle cx="12" cy="12" r="5" />
                            <line x1="12" y1="1" x2="12" y2="3" />
                            <line x1="12" y1="21" x2="12" y2="23" />
                            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                            <line x1="1" y1="12" x2="3" y2="12" />
                            <line x1="21" y1="12" x2="23" y2="12" />
                            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                        </svg>
                    ) : (
                        /* Moon Icon */
                        <svg viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round">
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                        </svg>
                    )}
                </button>

                <div className="login-right-content">
                    <div className="login-card">

                        {/* Top Folder Icon Badge above Welcome Back! */}
                        <div className="card-icon-wrap folder-badge">
                            <svg viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                            </svg>
                        </div>

                        <h2 className="card-title">Welcome Back!</h2>
                        <p className="card-subtitle">Sign in to your account</p>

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

                            {/* Submit - Strictly NO click animations */}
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

                        {/* Google Social Button ONLY */}
                        <button type="button" className="google-btn" onClick={handleGoogleLogin}>
                            <svg className="google-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                            </svg>
                            Google
                        </button>

                        {/* Invisible container for official Google One-Tap/Login iframe */}
                        <div id="google-invisible-btn" style={{ display: "none" }} />

                    </div>

                    {/* Sign up link */}
                    <p className="register-row">
                        Don't have an account?{" "}
                        <Link to="/register" className="register-link">
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>

        </div>
    );
};

export default Login;
