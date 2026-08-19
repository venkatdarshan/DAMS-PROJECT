import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getDashboardSummary, getRecentAssets } from "../../api/dashboardApi";
import { getAllActivityLogs } from "../../api/activityLogApi";
import {
    FaCloudUploadAlt,
    FaFolderOpen,
    FaFolder,
    FaStar,
    FaArrowRight,
    FaEllipsisV,
    FaRegFileAlt,
    FaDownload,
    FaShareAlt,
    FaHistory
} from "react-icons/fa";
import "./Dashboard.css";

/* ── Helper methods ── */
const formatBytes = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(2)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(2)} MB`;
    return `${(bytes / 1073741824).toFixed(2)} GB`;
};

const getFileIcon = (fileType) => {
    if (!fileType) return { icon: "📄", bg: "#f1f5f9", color: "#64748b" };
    const t = fileType.toLowerCase();
    if (t.includes("pdf")) return { icon: "📕", bg: "#fef2f2", color: "#ef4444" };
    if (t.startsWith("image")) return { icon: "🖼️", bg: "#f0fdf4", color: "#22c55e" };
    if (t.includes("video")) return { icon: "🎬", bg: "#fff7ed", color: "#f97316" };
    if (t.includes("word") || t.includes("document") || t.includes("docx")) return { icon: "📝", bg: "#eff6ff", color: "#3b82f6" };
    if (t.includes("zip") || t.includes("rar") || t.includes("tar")) return { icon: "🗄️", bg: "#fef3c7", color: "#d97706" };
    if (t.includes("sheet") || t.includes("excel")) return { icon: "📊", bg: "#f0fdf4", color: "#16a34a" };
    return { icon: "📄", bg: "#f8fafc", color: "#64748b" };
};

const getFileTypeName = (fileType) => {
    if (!fileType) return "File";
    const t = fileType.toLowerCase();
    if (t.includes("pdf")) return "PDF";
    if (t.includes("zip") || t.includes("rar")) return "ZIP";
    if (t.startsWith("image")) return "Image";
    if (t.includes("video") || t.includes("mp4")) return "Video";
    if (t.includes("word") || t.includes("document") || t.includes("docx")) return "Document";
    return "File";
};

const formatUploadedDate = (dateStr) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    }); // e.g. "May 20, 2025"
};

const timeAgo = (dateStr) => {
    if (!dateStr) return "—";
    const str = dateStr.endsWith("Z") ? dateStr : dateStr + "Z";
    const seconds = Math.floor((Date.now() - new Date(str).getTime()) / 1000);
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    const hours = Math.floor(seconds / 3600);
    if (hours === 1) return "1 hour ago";
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(seconds / 86400);
    if (days === 1) return "Yesterday";
    return `${days} days ago`;
};

const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [summary, setSummary] = useState({});
    const [recentAssets, setRecentAssets] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [sumRes, recentRes, actRes] = await Promise.allSettled([
                getDashboardSummary(),
                getRecentAssets(),
                getAllActivityLogs()
            ]);

            if (sumRes.status === "fulfilled") {
                setSummary(sumRes.value || {});
            }
            if (recentRes.status === "fulfilled") {
                setRecentAssets(Array.isArray(recentRes.value) ? recentRes.value : []);
            }
            if (actRes.status === "fulfilled") {
                const logs = Array.isArray(actRes.value) ? actRes.value : (actRes.value?.data || []);
                setActivities(logs.slice(0, 4)); // Only show top 4 activity logs matching mockup
            }
        } catch (err) {
            console.error("Error loading dashboard data:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleQuickAction = (route) => {
        navigate(route);
    };

    // Helper to format activity messages
    const getActivityDetails = (log) => {
        const action = log.action || "";
        const cleanAction = action.toLowerCase();
        
        let message = `${log.fullName || "User"} performed action: ${action}`;
        let icon = <FaHistory />;
        let iconBg = "#f1f5f9";
        let iconColor = "#64748b";

        if (cleanAction.includes("upload")) {
            message = log.userId === user?.userId ? "You uploaded " : `${log.fullName || "Someone"} uploaded `;
            icon = <FaCloudUploadAlt />;
            iconBg = "#e8f5ee";
            iconColor = "#1a5c38";
        } else if (cleanAction.includes("favorite") || cleanAction.includes("star")) {
            message = log.userId === user?.userId ? "You favorited " : `${log.fullName || "Someone"} favorited `;
            icon = <FaStar />;
            iconBg = "#fef3c7";
            iconColor = "#d97706";
        } else if (cleanAction.includes("download")) {
            message = log.userId === user?.userId ? "You downloaded " : `${log.fullName || "Someone"} downloaded `;
            icon = <FaDownload />;
            iconBg = "#f3e8ff";
            iconColor = "#8b5cf6";
        } else if (cleanAction.includes("share")) {
            message = log.userId === user?.userId ? "You shared " : `${log.fullName || "Someone"} shared `;
            icon = <FaShareAlt />;
            iconBg = "#e0f2fe";
            iconColor = "#0284c7";
        }

        return { message, icon, iconBg, iconColor };
    };

    if (loading) {
        return (
            <div className="dash-loading">
                <div className="dash-spinner" />
                <p>Loading Dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            {/* ── WELCOME BANNER HEADER ── */}
            <div className="dash-header">
                <div>
                    <h1>Welcome back, {user?.fullName || "User"}! 👋</h1>
                    <p>Here's an overview of your digital assets.</p>
                </div>
                <button
                    className="upload-asset-btn"
                    onClick={() => navigate("/assets/add")}
                >
                    <FaCloudUploadAlt style={{ marginRight: "8px" }} /> Upload Asset
                </button>
            </div>

            {/* ── METRIC CARDS ROW ── */}
            <div className="metric-cards-row">
                {/* Card 1: My Assets */}
                <div className="metric-card green" onClick={() => navigate("/assets")}>
                    <div className="metric-card-inner">
                        <div className="metric-icon-circle green">
                            <FaRegFileAlt />
                        </div>
                        <div className="metric-info">
                            <span className="metric-label">My Assets</span>
                            <span className="metric-value">{summary.myAssetsCount ?? 0}</span>
                            <span className="metric-subtext">Files uploaded by you</span>
                        </div>
                        <FaArrowRight className="metric-arrow green" />
                    </div>
                </div>

                {/* Card 2: Favorites */}
                <div className="metric-card yellow" onClick={() => navigate("/favorites")}>
                    <div className="metric-card-inner">
                        <div className="metric-icon-circle yellow">
                            <FaStar />
                        </div>
                        <div className="metric-info">
                            <span className="metric-label">Favorites</span>
                            <span className="metric-value">{summary.myFavoritesCount ?? 0}</span>
                            <span className="metric-subtext">Your favorite assets</span>
                        </div>
                        <FaArrowRight className="metric-arrow yellow" />
                    </div>
                </div>

                {/* Card 3: Downloads */}
                <div className="metric-card purple" onClick={() => navigate("/downloads")}>
                    <div className="metric-card-inner">
                        <div className="metric-icon-circle purple">
                            <FaDownload />
                        </div>
                        <div className="metric-info">
                            <span className="metric-label">Downloads</span>
                            <span className="metric-value">{summary.myDownloadsCount ?? 0}</span>
                            <span className="metric-subtext">Files downloaded</span>
                        </div>
                        <FaArrowRight className="metric-arrow purple" />
                    </div>
                </div>

                {/* Card 4: Shared With Me */}
                <div className="metric-card blue" onClick={() => navigate("/shared")}>
                    <div className="metric-card-inner">
                        <div className="metric-icon-circle blue">
                            <FaShareAlt />
                        </div>
                        <div className="metric-info">
                            <span className="metric-label">Shared With Me</span>
                            <span className="metric-value">{summary.sharedWithMeCount ?? 0}</span>
                            <span className="metric-subtext">Assets shared by others</span>
                        </div>
                        <FaArrowRight className="metric-arrow blue" />
                    </div>
                </div>
            </div>

            {/* ── MIDDLE ROW: RECENT ASSETS & QUICK ACTIONS ── */}
            <div className="dash-middle-row">
                {/* Recent Assets Card (Left) */}
                <div className="dash-card recent-assets-card">
                    <div className="dash-card-header">
                        <h2>Recent Assets</h2>
                        <button className="view-all-btn" onClick={() => navigate("/assets")}>
                            View All
                        </button>
                    </div>
                    <div className="recent-assets-table-wrap">
                        {recentAssets.length > 0 ? (
                            <table className="recent-assets-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Type</th>
                                        <th>Uploaded On</th>
                                        <th>Size</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentAssets.map((asset) => {
                                        const { icon, bg, color } = getFileIcon(asset.fileType);
                                        return (
                                            <tr key={asset.assetId} onClick={() => navigate(`/assets/details/${asset.assetId}`)}>
                                                <td className="asset-name-cell">
                                                    <span className="asset-file-icon" style={{ background: bg, color }}>
                                                        {icon}
                                                    </span>
                                                    <span className="asset-title-text" title={asset.title}>
                                                        {asset.title}
                                                    </span>
                                                </td>
                                                <td>{getFileTypeName(asset.fileType)}</td>
                                                <td>{formatUploadedDate(asset.uploadedAt)}</td>
                                                <td>{formatBytes(asset.fileSize)}</td>
                                                <td className="action-cell" onClick={(e) => e.stopPropagation()}>
                                                    <button className="recent-more-btn">
                                                        <FaEllipsisV />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        ) : (
                            <div className="empty-state">No recent assets found.</div>
                        )}
                    </div>
                </div>

                {/* Quick Actions Card (Right) */}
                <div className="dash-card quick-actions-card">
                    <h2>Quick Actions</h2>
                    <div className="quick-actions-grid">
                        <button className="quick-action-btn" onClick={() => handleQuickAction("/assets/add")}>
                            <div className="action-icon-wrap green">
                                <FaCloudUploadAlt />
                            </div>
                            <span className="action-title">Upload Asset</span>
                            <span className="action-desc">Upload new files</span>
                        </button>

                        <button className="quick-action-btn" onClick={() => handleQuickAction("/folders")}>
                            <div className="action-icon-wrap purple">
                                <FaFolderOpen />
                            </div>
                            <span className="action-title">Create Folder</span>
                            <span className="action-desc">Organize your assets</span>
                        </button>

                        <button className="quick-action-btn" onClick={() => handleQuickAction("/assets")}>
                            <div className="action-icon-wrap blue">
                                <FaFolder />
                            </div>
                            <span className="action-title">Browse Assets</span>
                            <span className="action-desc">View all assets</span>
                        </button>

                        <button className="quick-action-btn" onClick={() => handleQuickAction("/favorites")}>
                            <div className="action-icon-wrap orange">
                                <FaStar />
                            </div>
                            <span className="action-title">View Favorites</span>
                            <span className="action-desc">See your favorites</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* ── BOTTOM ROW: RECENT ACTIVITY ── */}
            <div className="dash-bottom-row">
                <div className="dash-card recent-activity-card">
                    <div className="dash-card-header">
                        <h2>Recent Activity</h2>
                        <button className="view-all-btn" onClick={() => navigate("/activity")}>
                            View All Activity
                        </button>
                    </div>
                    <div className="activity-cards-grid">
                        {activities.length > 0 ? (
                            activities.map((log) => {
                                const { message, icon, iconBg, iconColor } = getActivityDetails(log);
                                return (
                                    <div className="activity-card-item" key={log.activityLogId}>
                                        <div className="activity-icon-bullet" style={{ background: iconBg, color: iconColor }}>
                                            {icon}
                                        </div>
                                        <div className="activity-item-content">
                                            <p className="activity-msg-text">
                                                {message}
                                                <strong>{log.entityId ? (log.entityName || "asset") : ""}</strong>
                                            </p>
                                            <span className="activity-time-text">{timeAgo(log.createdAt)}</span>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="empty-state">No recent activity found.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
