import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    FaSearch,
    FaBell,
    FaSignOutAlt,
    FaUser,
    FaKey,
    FaBars,
    FaQuestionCircle,
} from "react-icons/fa";

import { useAuth } from "../context/AuthContext";
import { getMyNotifications } from "../api/notificationApi";

import "./TopNavbar.css";

const PAGE_TITLES = {
    "/dashboard":          "Dashboard",
    "/assets":             "Assets",
    "/assets/add":         "Add New Asset",
    "/categories":         "Categories",
    "/tags":               "Tags",
    "/folders":            "Folders",
    "/favorites":          "Favorites",
    "/shared":             "Shared with Me",
    "/activity":           "Activity Logs",
    "/reports":            "Reports",
    "/notifications":      "Notifications",
    "/users":              "Users",
    "/settings":           "Settings",
    "/downloads":          "Download History",
    "/change-password":    "Change Password",
    "/profile":            "Profile",
};

const getPageTitle = (pathname) => {
    if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
    if (pathname.includes("/assets/edit"))    return "Edit Asset";
    if (pathname.includes("/assets/details")) return "Asset Details";
    if (pathname.includes("/assetversions/upload")) return "Upload Version";
    if (pathname.includes("/assetversions"))  return "Asset Versions";
    return "Dashboard";
};

const TopNavbar = () => {
    const location  = useLocation();
    const navigate  = useNavigate();
    const { user, logout } = useAuth();

    const [unreadCount, setUnreadCount]     = useState(0);
    const [showDropdown, setShowDropdown]   = useState(false);
    const [globalSearch, setGlobalSearch]   = useState("");
    const dropdownRef                       = useRef(null);

    // Load unread notification count
    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const response = await getMyNotifications();
                const list = Array.isArray(response) ? response : (response.data || []);
                setUnreadCount(list.filter((n) => !n.isRead).length);
            } catch {
                // fail silently
            }
        };
        fetchNotifications();
    }, [location.pathname]);

    // Close dropdown on route change
    useEffect(() => {
        setShowDropdown(false);
    }, [location.pathname]);

    // Close dropdown on clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (globalSearch.trim()) {
            navigate(`/assets?search=${encodeURIComponent(globalSearch.trim())}`);
            setGlobalSearch("");
        }
    };

    const initials = user?.fullName
        ? user.fullName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
        : "U";

    return (
        <header className="top-navbar">
            {/* Left section: Toggle Hamburger & Title */}
            <div className="navbar-left">
                <button className="sidebar-toggle-btn" title="Toggle Sidebar">
                    <FaBars />
                </button>
                <h2 className="page-title">{getPageTitle(location.pathname)}</h2>
            </div>

            {/* Center section: Global Search Bar */}
            <form className="navbar-search-center" onSubmit={handleSearchSubmit}>
                <input
                    type="text"
                    placeholder="Search assets, folders, categories..."
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                />
                <button type="submit" className="search-submit-btn">
                    <FaSearch />
                </button>
            </form>

            {/* Right section: Notifications, Help, Profile */}
            <div className="navbar-right">
                {/* Notifications Bell */}
                <button
                    className="notification-btn"
                    onClick={() => navigate("/notifications")}
                    title="Notifications"
                >
                    <FaBell />
                    {unreadCount > 0 && (
                        <span className="notif-count">
                            {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                    )}
                </button>

                {/* Help button */}
                <button className="help-btn" title="Help Support">
                    <FaQuestionCircle />
                </button>

                {/* Avatar Profile Trigger */}
                <div
                    className="navbar-profile-trigger"
                    onClick={() => setShowDropdown((prev) => !prev)}
                    ref={dropdownRef}
                >
                    <div className="navbar-avatar-circle">{initials}</div>

                    {showDropdown && (
                        <div className="profile-dropdown-menu" onClick={(e) => e.stopPropagation()}>
                            <div className="dropdown-user-header">
                                <span className="dropdown-username">{user?.fullName}</span>
                                <span className="dropdown-useremail">{user?.email}</span>
                            </div>
                            <hr className="dropdown-menu-divider" />
                            <button
                                className="dropdown-menu-item"
                                onClick={() => navigate("/profile")}
                            >
                                <FaUser style={{ marginRight: "8px" }} /> My Profile
                            </button>
                            <button
                                className="dropdown-menu-item"
                                onClick={() => navigate("/change-password")}
                            >
                                <FaKey style={{ marginRight: "8px" }} /> Change Password
                            </button>
                            <hr className="dropdown-menu-divider" />
                            <button
                                className="dropdown-menu-item danger"
                                onClick={handleLogout}
                            >
                                <FaSignOutAlt style={{ marginRight: "8px" }} /> Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default TopNavbar;
