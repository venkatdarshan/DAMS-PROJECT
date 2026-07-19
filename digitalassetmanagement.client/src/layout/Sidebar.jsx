import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
    FaTachometerAlt,
    FaFolderOpen,
    FaFolder,
    FaList,
    FaTags,
    FaHeart,
    FaShareAlt,
    FaHistory,
    FaDownload,
    FaBell,
    FaUsers,
    FaCog,
    FaPlus,
    FaAngleDown,
    FaAngleRight,
    FaSignOutAlt,
    FaChartBar,
    FaHdd,
    FaArchive,
} from "react-icons/fa";

import { useAuth } from "../context/AuthContext";
import { getStorageUsage } from "../api/dashboardApi";
import "./Sidebar.css";

const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return "0 MB";
    const k = 1024;
    const dm = 2;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    if (bytes < 1048576) {
        return `${(bytes / 1048576).toFixed(2)} MB`;
    }
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    
    const [assetMenuOpen, setAssetMenuOpen] = useState(true);
    const [storage, setStorage] = useState({
        usedStorage: 0,
        totalStorage: 214748364800, // Default 200 GB
        usagePercentage: 0,
    });

    useEffect(() => {
        const fetchStorage = async () => {
            try {
                const response = await getStorageUsage();
                if (response) {
                    setStorage(response);
                }
            } catch (error) {
                console.error("Failed to load storage usage:", error);
            }
        };

        fetchStorage();

        window.addEventListener("storage-update", fetchStorage);
        return () => {
            window.removeEventListener("storage-update", fetchStorage);
        };
    }, [location]);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const usedStorageBytes = storage?.usedStorage ?? 0;
    const totalStorageBytes = storage?.totalStorage ?? 214748364800;
    const usagePercentageVal = storage?.usagePercentage ?? 0;

    const initials = user?.fullName
        ? user.fullName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
        : "U";

    const navItem = (to, icon, label) => (
        <li>
            <NavLink
                to={to}
                className={({ isActive }) =>
                    isActive ? "menu-item active" : "menu-item"
                }
            >
                <span className="menu-icon">{icon}</span>
                <span>{label}</span>
            </NavLink>
        </li>
    );

    return (
        <aside className="sidebar">
            {/* Logo section matching the visual mockup */}
            <div className="logo-section">
                <div className="brand-logo">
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

            {/* Navigation Menu */}
            <ul className="menu-list">
                {/* Dashboard */}
                {navItem("/dashboard", <FaTachometerAlt />, "Dashboard")}

                {/* Assets Collapsible */}
                <li>
                    <button
                        className="menu-item menu-button"
                        onClick={() => setAssetMenuOpen((o) => !o)}
                    >
                        <span className="menu-icon"><FaFolderOpen /></span>
                        <span>Assets</span>
                        {assetMenuOpen
                            ? <FaAngleDown className="arrow" />
                            : <FaAngleRight className="arrow" />}
                    </button>

                    {assetMenuOpen && (
                        <ul className="submenu">
                            <li>
                                <NavLink
                                    to="/assets"
                                    end
                                    className={({ isActive }) =>
                                        isActive ? "submenu-item active" : "submenu-item"
                                    }
                                >
                                    <FaFolderOpen />
                                    <span>All Assets</span>
                                </NavLink>
                            </li>
                            <li>
                                <NavLink
                                    to="/assets/add"
                                    className={({ isActive }) =>
                                        isActive ? "submenu-item active" : "submenu-item"
                                    }
                                >
                                    <FaPlus />
                                    <span>Add Asset</span>
                                </NavLink>
                            </li>
                        </ul>
                    )}
                </li>

                {/* Folders */}
                {navItem("/folders", <FaFolder />, "Folders")}

                {/* Categories */}
                {navItem("/categories", <FaList />, "Categories")}

                {/* Tags */}
                {navItem("/tags", <FaTags />, "Tags")}

                {/* Archives */}
                {navItem("/archives", <FaArchive />, "Archives")}

                {/* Favorites */}
                {navItem("/favorites", <FaHeart />, "Favorites")}

                {/* Shared */}
                {navItem("/shared", <FaShareAlt />, "Shared")}

                {/* Activity Logs */}
                {user?.role === "Admin" && navItem("/activity", <FaHistory />, "Activity")}

                {/* Reports */}
                {user?.role === "Admin" && navItem("/reports", <FaChartBar />, "Reports")}

                {/* Storage */}
                {user?.role === "Admin" && navItem("/storage", <FaHdd />, "Storage")}

                {/* Users */}
                {user?.role === "Admin" && navItem("/users", <FaUsers />, "Users")}

                {/* Settings */}
                {user?.role === "Admin" && navItem("/settings", <FaCog />, "Settings")}
            </ul>

            {/* Storage Progress Widget */}
            <div className="sidebar-storage">
                <div className="storage-header">
                    <span className="storage-title">
                        <FaHdd className="storage-icon-left" /> Storage Used
                    </span>
                </div>
                <div className="storage-bar">
                    <div className="storage-bar-progress" style={{ width: `${usagePercentageVal}%` }} />
                </div>
                <div className="storage-footer">
                    <span className="storage-text">{formatBytes(usedStorageBytes)} / {formatBytes(totalStorageBytes)}</span>
                    <span className="storage-pct-text">{usagePercentageVal}%</span>
                </div>
            </div>

            {/* Profile Avatar Card */}
            <div className="sidebar-profile-card" onClick={() => navigate("/profile")} style={{ cursor: "pointer" }}>
                <div className="profile-avatar-circle">
                    {initials}
                </div>
                <div className="profile-details">
                    <span className="profile-name">{user?.fullName || "User"}</span>
                    <span className="profile-role">{user?.role || "User"}</span>
                </div>
                <FaAngleRight className="profile-arrow" />
            </div>
        </aside>
    );
};

export default Sidebar;
