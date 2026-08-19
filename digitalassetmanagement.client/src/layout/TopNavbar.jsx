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
    FaHistory,
    FaTimes,
} from "react-icons/fa";

import { useAuth } from "../context/AuthContext";
import { getMyNotifications } from "../api/notificationApi";
import { getSearchSuggestions } from "../api/assetApi";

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
    const [searchMode, setSearchMode]       = useState("Hybrid");
    const [suggestions, setSuggestions]     = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [recentSearches, setRecentSearches]   = useState([]);
    const [showRecents, setShowRecents]         = useState(false);
    const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
    const [loadingSuggestions, setLoadingSuggestions]   = useState(false);
    
    const dropdownRef                       = useRef(null);
    const searchContainerRef                = useRef(null);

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

    // Load recent searches from LocalStorage
    useEffect(() => {
        const recents = JSON.parse(localStorage.getItem("recent_searches") || "[]");
        setRecentSearches(recents);
    }, []);

    // Debounce for autocomplete suggestions
    useEffect(() => {
        if (!globalSearch.trim()) {
            setSuggestions([]);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            try {
                setLoadingSuggestions(true);
                const list = await getSearchSuggestions(globalSearch.trim());
                setSuggestions(Array.isArray(list) ? list : []);
            } catch (err) {
                console.error("Suggestions error:", err);
            } finally {
                setLoadingSuggestions(false);
            }
        }, 350);

        return () => clearTimeout(delayDebounceFn);
    }, [globalSearch]);

    // Close dropdowns on route change
    useEffect(() => {
        setShowDropdown(false);
        setShowSuggestions(false);
        setShowRecents(false);
        setActiveSuggestionIdx(-1);
    }, [location.pathname]);

    // Close dropdowns on clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
                setShowSuggestions(false);
                setShowRecents(false);
                setActiveSuggestionIdx(-1);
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

    const triggerSearch = (queryStr) => {
        const cleaned = queryStr.trim();
        if (!cleaned) return;

        // Save to recent searches
        let recents = JSON.parse(localStorage.getItem("recent_searches") || "[]");
        recents = recents.filter(x => x.toLowerCase() !== cleaned.toLowerCase());
        recents.unshift(cleaned);
        recents = recents.slice(0, 5);
        localStorage.setItem("recent_searches", JSON.stringify(recents));
        setRecentSearches(recents);

        setShowSuggestions(false);
        setShowRecents(false);
        setActiveSuggestionIdx(-1);
        setGlobalSearch("");

        navigate(`/assets/search?q=${encodeURIComponent(cleaned)}&searchMode=${encodeURIComponent(searchMode)}`);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        triggerSearch(globalSearch);
    };

    const handleKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            if (showSuggestions && suggestions.length > 0) {
                setActiveSuggestionIdx((prev) =>
                    prev < suggestions.length - 1 ? prev + 1 : 0
                );
            } else if (showRecents && recentSearches.length > 0) {
                setActiveSuggestionIdx((prev) =>
                    prev < recentSearches.length - 1 ? prev + 1 : 0
                );
            }
        }
        else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (showSuggestions && suggestions.length > 0) {
                setActiveSuggestionIdx((prev) =>
                    prev > 0 ? prev - 1 : suggestions.length - 1
                );
            } else if (showRecents && recentSearches.length > 0) {
                setActiveSuggestionIdx((prev) =>
                    prev > 0 ? prev - 1 : recentSearches.length - 1
                );
            }
        }
        else if (e.key === "Enter") {
            if (activeSuggestionIdx >= 0) {
                e.preventDefault();
                const selectedVal = showSuggestions
                    ? suggestions[activeSuggestionIdx]
                    : recentSearches[activeSuggestionIdx];
                triggerSearch(selectedVal);
            }
        }
        else if (e.key === "Escape") {
            setShowSuggestions(false);
            setShowRecents(false);
            setActiveSuggestionIdx(-1);
            e.target.blur();
        }
    };

    const clearRecents = (e) => {
        e.stopPropagation();
        e.preventDefault();
        localStorage.removeItem("recent_searches");
        setRecentSearches([]);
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
            <div className="navbar-search-center" ref={searchContainerRef}>
                <form onSubmit={handleSearchSubmit} style={{ width: "100%", display: "flex", position: "relative", alignItems: "center" }}>
                    <select
                        className="navbar-search-mode-select"
                        value={searchMode}
                        onChange={(e) => setSearchMode(e.target.value)}
                        title="Search Mode"
                        style={{
                            background: "#ffffff",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            padding: "4px 8px",
                            fontSize: "0.78rem",
                            fontWeight: "600",
                            color: "#16a34a",
                            marginRight: "8px",
                            cursor: "pointer",
                            outline: "none"
                        }}
                    >
                        <option value="Hybrid">⚡ Hybrid</option>
                        <option value="Semantic">✨ Semantic</option>
                        <option value="Keyword">🔍 Keyword</option>
                    </select>
                    <input
                        type="text"
                        placeholder="Search assets, folders, categories..."
                        value={globalSearch}
                        onChange={(e) => {
                            setGlobalSearch(e.target.value);
                            setShowSuggestions(e.target.value !== "");
                            setShowRecents(e.target.value === "");
                            setActiveSuggestionIdx(-1);
                        }}
                        onFocus={(e) => {
                            setShowSuggestions(e.target.value !== "");
                            setShowRecents(e.target.value === "");
                            setActiveSuggestionIdx(-1);
                        }}
                        onKeyDown={handleKeyDown}
                        autoComplete="off"
                    />
                    {globalSearch && (
                        <button 
                            type="button" 
                            className="search-clear-btn" 
                            onClick={() => {
                                setGlobalSearch("");
                                setShowSuggestions(false);
                                setShowRecents(true);
                                setActiveSuggestionIdx(-1);
                            }}
                            title="Clear search"
                            style={{
                                position: "absolute",
                                right: "42px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                background: "none",
                                border: "none",
                                color: "#94a3b8",
                                cursor: "pointer",
                                padding: "4px",
                                display: "flex",
                                alignItems: "center"
                            }}
                        >
                            <FaTimes />
                        </button>
                    )}
                    <button type="submit" className="search-submit-btn">
                        <FaSearch />
                    </button>
                </form>

                {/* Suggestions List */}
                {showSuggestions && suggestions.length > 0 && (
                    <div className="search-dropdown-menu">
                        {suggestions.map((item, idx) => (
                            <div
                                key={idx}
                                className={`search-dropdown-item ${idx === activeSuggestionIdx ? "active" : ""}`}
                                onMouseDown={() => triggerSearch(item)}
                            >
                                <FaSearch className="dropdown-item-icon" style={{ marginRight: "10px", color: "#94a3b8" }} />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Loading Indicator */}
                {showSuggestions && loadingSuggestions && (
                    <div className="search-dropdown-menu loading" style={{ padding: "12px", textAlign: "center", color: "#94a3b8" }}>
                        <span>Searching...</span>
                    </div>
                )}

                {/* Recent Searches */}
                {showRecents && recentSearches.length > 0 && (
                    <div className="search-dropdown-menu">
                        <div className="dropdown-section-header" style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", borderBottom: "1px solid #f1f5f9", fontSize: "0.78rem", fontWeight: "600", color: "#94a3b8" }}>
                            <span className="section-title">Recent Searches</span>
                            <button className="clear-history-btn" onMouseDown={clearRecents} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "0.78rem", fontWeight: "600" }}>
                                Clear History
                            </button>
                        </div>
                        {recentSearches.map((item, idx) => (
                            <div
                                key={idx}
                                className={`search-dropdown-item recent ${idx === activeSuggestionIdx ? "active" : ""}`}
                                onMouseDown={() => triggerSearch(item)}
                            >
                                <FaHistory className="dropdown-item-icon" style={{ marginRight: "10px", color: "#94a3b8" }} />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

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
