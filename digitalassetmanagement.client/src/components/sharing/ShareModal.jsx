import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import {
    FaShareAlt,
    FaTimes,
    FaUser,
    FaLock,
    FaCalendarAlt,
    FaCommentAlt,
    FaCheck,
    FaSearch,
} from "react-icons/fa";
import { shareAsset } from "../../api/shareApi";
import { getAllUsers } from "../../api/userApi";
import "./ShareModal.css";

const ShareModal = ({ asset, isOpen, onClose, onSuccess }) => {
    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [userSearch, setUserSearch] = useState("");
    const [showUserDropdown, setShowUserDropdown] = useState(false);
    
    const [permission, setPermission] = useState("View");
    const [expiryOption, setExpiryOption] = useState("never"); // "never", "1day", "7days", "30days", "custom"
    const [customExpiry, setCustomExpiry] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const dropdownRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            fetchUsers();
            setSelectedUser(null);
            setUserSearch("");
            setPermission("View");
            setExpiryOption("never");
            setCustomExpiry("");
            setMessage("");
        }
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowUserDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchUsers = async () => {
        try {
            setLoadingUsers(true);
            const res = await getAllUsers();
            const list = Array.isArray(res) ? res : (res?.data || []);
            setUsers(list);
        } catch (err) {
            console.error("Failed to load users for share modal:", err);
            toast.error("Failed to load user list.");
        } finally {
            setLoadingUsers(false);
        }
    };

    if (!isOpen || !asset) return null;

    const filteredUsers = users.filter((u) => {
        const q = userSearch.toLowerCase();
        const name = (u.fullName || u.username || "").toLowerCase();
        const email = (u.email || "").toLowerCase();
        return name.includes(q) || email.includes(q);
    });

    const calculateExpiryDate = () => {
        if (expiryOption === "never") return null;
        const now = new Date();
        if (expiryOption === "1day") {
            now.setDate(now.getDate() + 1);
            return now.toISOString();
        }
        if (expiryOption === "7days") {
            now.setDate(now.getDate() + 7);
            return now.toISOString();
        }
        if (expiryOption === "30days") {
            now.setDate(now.getDate() + 30);
            return now.toISOString();
        }
        if (expiryOption === "custom" && customExpiry) {
            return new Date(customExpiry).toISOString();
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedUser) {
            toast.error("Please select a recipient user to share with.");
            return;
        }

        setSubmitting(true);
        try {
            const expiresAt = calculateExpiryDate();

            const payload = {
                assetId: asset.assetId,
                sharedWithUserId: selectedUser.userId,
                permission: permission,
                expiresAt: expiresAt,
                message: message.trim() || null,
            };

            await shareAsset(payload);
            toast.success(`Asset shared successfully with ${selectedUser.fullName || selectedUser.username}!`);
            if (onSuccess) onSuccess();
            onClose();
        } catch (err) {
            console.error("Share Asset error:", err);
            toast.error(err?.response?.data?.message || err?.message || "Failed to share asset.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="share-modal-overlay" onClick={onClose}>
            <div className="share-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="share-modal-header">
                    <div className="title-with-icon">
                        <div className="share-icon-badge">
                            <FaShareAlt />
                        </div>
                        <div>
                            <h2>Share Asset</h2>
                            <p className="subtitle">Grant team members access to this asset with custom permissions.</p>
                        </div>
                    </div>
                    <button className="close-btn" onClick={onClose} title="Close">
                        <FaTimes />
                    </button>
                </div>

                {/* Asset Banner */}
                <div className="share-asset-banner">
                    <div className="banner-icon">📄</div>
                    <div className="banner-info">
                        <h4>{asset.title || asset.fileName || "Selected Asset"}</h4>
                        <p>{asset.fileName} • {asset.categoryName || "General"}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="share-modal-form">
                    {/* Recipient User Search Selector */}
                    <div className="form-group" ref={dropdownRef}>
                        <label className="form-label">
                            <FaUser style={{ marginRight: "6px", color: "#16a34a" }} />
                            Share With Recipient User *
                        </label>
                        <div className="user-search-input-wrap">
                            <FaSearch className="search-icn" />
                            <input
                                type="text"
                                className="user-search-field"
                                placeholder={selectedUser ? `${selectedUser.fullName || selectedUser.username} (${selectedUser.email || `ID #${selectedUser.userId}`})` : "Type to search users by name or email..."}
                                value={userSearch}
                                onChange={(e) => {
                                    setUserSearch(e.target.value);
                                    setShowUserDropdown(true);
                                    if (selectedUser) setSelectedUser(null);
                                }}
                                onFocus={() => setShowUserDropdown(true)}
                            />
                            {selectedUser && (
                                <button
                                    type="button"
                                    className="clear-selected-user"
                                    onClick={() => {
                                        setSelectedUser(null);
                                        setUserSearch("");
                                    }}
                                >
                                    <FaTimes />
                                </button>
                            )}
                        </div>

                        {/* Selected User Pill */}
                        {selectedUser && (
                            <div className="selected-user-pill">
                                <FaCheck style={{ color: "#16a34a", marginRight: "6px" }} />
                                <span>Sharing with <strong>{selectedUser.fullName || selectedUser.username}</strong> ({selectedUser.email || `User #${selectedUser.userId}`})</span>
                            </div>
                        )}

                        {/* Dropdown Menu */}
                        {showUserDropdown && !selectedUser && (
                            <div className="user-dropdown-menu">
                                {loadingUsers ? (
                                    <div className="dropdown-item loading">Loading users...</div>
                                ) : filteredUsers.length === 0 ? (
                                    <div className="dropdown-item empty">No matching users found</div>
                                ) : (
                                    filteredUsers.map((u) => (
                                        <div
                                            key={u.userId}
                                            className="dropdown-item"
                                            onClick={() => {
                                                setSelectedUser(u);
                                                setUserSearch("");
                                                setShowUserDropdown(false);
                                            }}
                                        >
                                            <div className="user-avatar-circle">
                                                {(u.fullName || u.username || "U")[0].toUpperCase()}
                                            </div>
                                            <div className="user-dropdown-meta">
                                                <span className="user-name">{u.fullName || u.username}</span>
                                                <span className="user-email">{u.email || `User ID #${u.userId}`}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Permission Selector */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaLock style={{ marginRight: "6px", color: "#16a34a" }} />
                            Permission Access Level *
                        </label>
                        <div className="permission-options-grid">
                            <div
                                className={`perm-card ${permission === "View" ? "active" : ""}`}
                                onClick={() => setPermission("View")}
                            >
                                <div className="perm-title">View Only</div>
                                <div className="perm-desc">Recipient can view & preview asset details, but cannot download or edit.</div>
                            </div>
                            <div
                                className={`perm-card ${permission === "Can Download" ? "active" : ""}`}
                                onClick={() => setPermission("Can Download")}
                            >
                                <div className="perm-title">Can Download</div>
                                <div className="perm-desc">Recipient can view, preview, and download the asset file.</div>
                            </div>
                            <div
                                className={`perm-card ${permission === "Can Edit" ? "active" : ""}`}
                                onClick={() => setPermission("Can Edit")}
                            >
                                <div className="perm-title">Can Edit</div>
                                <div className="perm-desc">Recipient can view, download, and edit asset metadata.</div>
                            </div>
                        </div>
                    </div>

                    {/* Expiry Selector */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaCalendarAlt style={{ marginRight: "6px", color: "#16a34a" }} />
                            Share Expiration
                        </label>
                        <div className="expiry-row">
                            <select
                                className="expiry-select"
                                value={expiryOption}
                                onChange={(e) => setExpiryOption(e.target.value)}
                            >
                                <option value="never">Never Expires</option>
                                <option value="1day">Expires in 24 Hours (1 Day)</option>
                                <option value="7days">Expires in 7 Days</option>
                                <option value="30days">Expires in 30 Days</option>
                                <option value="custom">Custom Date</option>
                            </select>

                            {expiryOption === "custom" && (
                                <input
                                    type="date"
                                    className="custom-date-picker"
                                    value={customExpiry}
                                    onChange={(e) => setCustomExpiry(e.target.value)}
                                    min={new Date().toISOString().split("T")[0]}
                                    required
                                />
                            )}
                        </div>
                    </div>

                    {/* Optional Message */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaCommentAlt style={{ marginRight: "6px", color: "#16a34a" }} />
                            Note / Message (Optional)
                        </label>
                        <textarea
                            className="message-textarea"
                            rows="2"
                            placeholder="Add a message for the recipient..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            maxLength={500}
                        />
                    </div>

                    <div className="share-modal-actions">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={submitting}>
                            {submitting ? "Sharing..." : "Share Asset"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ShareModal;
