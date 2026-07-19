import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./UserProfile.css";

const UserProfile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("profile");

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const getRoleBadgeStyle = (role) => {
        const styles = {
            Admin:     { bg: "#fef3c7", color: "#d97706" },
            Manager:   { bg: "#dbeafe", color: "#1d4ed8" },
            Viewer:    { bg: "#dcfce7", color: "#15803d" },
            Uploader:  { bg: "#f3e8ff", color: "#7e22ce" },
        };
        return styles[role] || { bg: "#f3f4f6", color: "#374151" };
    };

    const roleStyle = getRoleBadgeStyle(user?.role);

    return (
        <div className="profile-page">
            <div className="profile-header">
                <div>
                    <h1>My Profile</h1>
                    <p>Manage your account and user profile</p>
                </div>
            </div>

            <div className="profile-layout">
                <div className="profile-sidebar-card">
                    <div className="avatar-circle">
                        {user?.fullName
                            ? user.fullName.charAt(0).toUpperCase()
                            : "U"}
                    </div>
                    <h2 className="profile-name">{user?.fullName || "User"}</h2>
                    <p className="profile-email">{user?.email || "—"}</p>
                    <span
                        className="role-badge"
                        style={{ background: roleStyle.bg, color: roleStyle.color }}
                    >
                        {user?.role || "User"}
                    </span>

                    <div className="profile-actions">
                        <button
                            className="change-pw-btn"
                            onClick={() => navigate("/change-password")}
                        >
                            🔒 Change Password
                        </button>
                        <button className="logout-btn" onClick={handleLogout}>
                            🚪 Logout
                        </button>
                    </div>
                </div>

                <div className="profile-main">
                    <div className="tab-bar">
                        {["profile", "account"].map((tab) => (
                            <button
                                key={tab}
                                className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab === "profile" ? "👤 Profile" : "⚙️ Account"}
                            </button>
                        ))}
                    </div>

                    {activeTab === "profile" && (
                        <div className="tab-content">
                            <h3>Profile Information</h3>
                            <div className="info-grid">
                                <div className="info-row">
                                    <span className="info-label">Full Name</span>
                                    <span className="info-value">{user?.fullName || "—"}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Email</span>
                                    <span className="info-value">{user?.email || "—"}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">User ID</span>
                                    <span className="info-value">{user?.userId || "—"}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Role</span>
                                    <span
                                        className="info-value role-text"
                                        style={{ color: roleStyle.color }}
                                    >
                                        {user?.role || "—"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "account" && (
                        <div className="tab-content">
                            <h3>Account Actions</h3>
                            <div className="account-cards">
                                <div className="action-card" onClick={() => navigate("/change-password")}>
                                    <span className="action-icon">🔒</span>
                                    <div>
                                        <h4>Change Password</h4>
                                        <p>Update your login password</p>
                                    </div>
                                    <span className="arrow">→</span>
                                </div>
                                <div className="action-card" onClick={() => navigate("/dashboard")}>
                                    <span className="action-icon">📊</span>
                                    <div>
                                        <h4>Dashboard</h4>
                                        <p>View your asset overview</p>
                                    </div>
                                    <span className="arrow">→</span>
                                </div>
                                <div className="action-card" onClick={() => navigate("/favorites")}>
                                    <span className="action-icon">❤️</span>
                                    <div>
                                        <h4>My Favorites</h4>
                                        <p>View your saved assets</p>
                                    </div>
                                    <span className="arrow">→</span>
                                </div>
                                <div className="action-card danger" onClick={handleLogout}>
                                    <span className="action-icon">🚪</span>
                                    <div>
                                        <h4>Sign Out</h4>
                                        <p>Log out of your account</p>
                                    </div>
                                    <span className="arrow">→</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
