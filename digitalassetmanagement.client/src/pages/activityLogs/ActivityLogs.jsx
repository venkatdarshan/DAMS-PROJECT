import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { getAllActivityLogs, deleteActivityLog } from "../../api/activityLogApi";
import { formatDateTime } from "../../utils/dateUtils";
import "./ActivityLogs.css";

// Backend ActivityLogDto fields (JSON camelCase):
//   activityLogId, userId, action, entityName, entityId, createdAt
// GET /api/ActivityLogs returns raw array (no envelope)
// DELETE returns 204 No Content

const ACTION_COLORS = {
    upload:   { bg: "#ecfdf5", color: "#059669", icon: "⬆️" },
    download: { bg: "#eff6ff", color: "#2563eb", icon: "⬇️" },
    delete:   { bg: "#fef2f2", color: "#dc2626", icon: "🗑️" },
    edit:     { bg: "#fffbeb", color: "#d97706", icon: "✏️" },
    update:   { bg: "#fffbeb", color: "#d97706", icon: "✏️" },
    view:     { bg: "#f0f9ff", color: "#0284c7", icon: "👁️" },
    share:    { bg: "#fdf4ff", color: "#9333ea", icon: "📤" },
    login:    { bg: "#f0fdf4", color: "#16a34a", icon: "🔑" },
    create:   { bg: "#f0fdf4", color: "#16a34a", icon: "➕" },
    default:  { bg: "#f9fafb", color: "#6b7280", icon: "📝" },
};

const getActionStyle = (action) => {
    if (!action) return ACTION_COLORS.default;
    const key = action.toLowerCase();
    return ACTION_COLORS[key] || ACTION_COLORS.default;
};

const ActivityLogs = () => {
    const [logs, setLogs] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [actionFilter, setActionFilter] = useState("All");

    useEffect(() => { loadLogs(); }, []);

    useEffect(() => {
        let result = logs;

        if (search) {
            const q = search.toLowerCase();
            result = result.filter(
                (l) =>
                    (l.action     || "").toLowerCase().includes(q) ||
                    (l.entityName || "").toLowerCase().includes(q) ||
                    String(l.userId || "").includes(q)
            );
        }

        if (actionFilter !== "All") {
            result = result.filter(
                (l) =>
                    (l.action || "").toLowerCase() === actionFilter.toLowerCase()
            );
        }

        setFiltered(result);
    }, [logs, search, actionFilter]);

    const loadLogs = async () => {
        try {
            const response = await getAllActivityLogs();
            // GET /api/ActivityLogs returns raw array
            const list = Array.isArray(response)
                ? response
                : (response.data || []);
            setLogs(list);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load activity logs.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: "Delete this log?",
            text: "This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e74c3c",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, delete it",
        });
        if (!result.isConfirmed) return;
        try {
            await deleteActivityLog(id);
            toast.success("Log deleted.");
            loadLogs();
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete log.");
        }
    };

    const uniqueActions = [
        "All",
        ...new Set(logs.map((l) => l.action).filter(Boolean)),
    ];

    return (
        <div className="activity-page">
            <div className="activity-header">
                <div>
                    <h1>Activity Logs</h1>
                    <p>Track all actions performed across the system</p>
                </div>
            </div>

            <div className="activity-filters">
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search logs..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select
                    className="action-filter"
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                >
                    {uniqueActions.map((a) => (
                        <option key={a} value={a}>{a}</option>
                    ))}
                </select>
                <span className="count-badge">
                    {filtered.length} log{filtered.length !== 1 ? "s" : ""}
                </span>
            </div>

            {loading ? (
                <div className="loading-state">Loading...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">📋</span>
                    <h3>No activity logs found</h3>
                    <p>Actions taken in the system will appear here.</p>
                </div>
            ) : (
                <div className="activity-list">
                    {filtered.map((log) => {
                        const style = getActionStyle(log.action);
                        return (
                            <div
                                className="log-item"
                                key={log.activityLogId}
                            >
                                <div
                                    className="log-icon"
                                    style={{
                                        background: style.bg,
                                        color: style.color,
                                    }}
                                >
                                    {style.icon}
                                </div>
                                <div className="log-body">
                                    <div className="log-top">
                                        <span
                                            className="log-action"
                                            style={{ color: style.color }}
                                        >
                                            {/* ✅ action — correct backend field */}
                                            {log.action || "Action"}
                                        </span>
                                        <span className="log-user">
                                            {/* ✅ entityName — correct backend field */}
                                            {log.entityName
                                                ? `on ${log.entityName}`
                                                : `by User #${log.userId}`}
                                        </span>
                                    </div>
                                    <p className="log-details">
                                        {log.entityName
                                            ? `Entity: ${log.entityName}${
                                                  log.entityId
                                                      ? ` (ID: ${log.entityId})`
                                                      : ""
                                              } · User ID: ${log.userId}`
                                            : `User ID: ${log.userId}`}
                                    </p>
                                </div>
                                <div className="log-meta">
                                    <span className="log-time">
                                        {/* ✅ createdAt — correct backend field, UTC-parsed */}
                                        {formatDateTime(log.createdAt)}
                                    </span>
                                    <button
                                        className="delete-log-btn"
                                        onClick={() =>
                                            handleDelete(log.activityLogId)
                                        }
                                        title="Delete log"
                                    >
                                        🗑
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ActivityLogs;
