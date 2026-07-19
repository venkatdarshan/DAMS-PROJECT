import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
    getMyNotifications,
    markAsRead,
    deleteNotification,
} from "../../api/notificationApi";
import { formatDateTime } from "../../utils/dateUtils";
import "./Notifications.css";

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("All"); // All | Unread | Read

    useEffect(() => { loadNotifications(); }, []);

    const loadNotifications = async () => {
        try {
            const response = await getMyNotifications();
            // Backend returns raw array for notifications
            const list = Array.isArray(response) ? response : (response.data || []);
            setNotifications(list);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load notifications.");
        } finally {
            setLoading(false);
        }
    };

    const handleMarkRead = async (id) => {
        try {
            await markAsRead(id);
            setNotifications((prev) =>
                prev.map((n) =>
                    n.notificationId === id ? { ...n, isRead: true } : n
                )
            );
            toast.success("Marked as read.");
        } catch (err) {
            console.error(err);
            toast.error("Failed to mark as read.");
        }
    };

    const handleMarkAllRead = async () => {
        const unread = notifications.filter((n) => !n.isRead);
        if (unread.length === 0) { toast.info("All notifications are already read."); return; }
        try {
            await Promise.all(unread.map((n) => markAsRead(n.notificationId)));
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            toast.success("All notifications marked as read.");
        } catch (err) {
            console.error(err);
            toast.error("Failed to mark all as read.");
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: "Delete notification?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e74c3c",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Delete",
        });
        if (!result.isConfirmed) return;
        try {
            await deleteNotification(id);
            setNotifications((prev) => prev.filter((n) => n.notificationId !== id));
            toast.success("Notification deleted.");
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete notification.");
        }
    };

    const filtered = notifications.filter((n) => {
        if (filter === "Unread") return !n.isRead;
        if (filter === "Read")   return n.isRead;
        return true;
    });

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return (
        <div className="notifications-page">
            <div className="notif-header">
                <div>
                    <h1>
                        Notifications
                        {unreadCount > 0 && (
                            <span className="unread-badge">{unreadCount}</span>
                        )}
                    </h1>
                    <p>Stay updated on asset activity</p>
                </div>
                <button className="mark-all-btn" onClick={handleMarkAllRead}>
                    ✓ Mark all as read
                </button>
            </div>

            <div className="notif-filter-tabs">
                {["All", "Unread", "Read"].map((tab) => (
                    <button
                        key={tab}
                        className={`filter-tab ${filter === tab ? "active" : ""}`}
                        onClick={() => setFilter(tab)}
                    >
                        {tab}
                        {tab === "Unread" && unreadCount > 0 && (
                            <span className="tab-count">{unreadCount}</span>
                        )}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="loading-state">Loading...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">🔔</span>
                    <h3>
                        {filter === "Unread"
                            ? "No unread notifications"
                            : "No notifications"}
                    </h3>
                    <p>You're all caught up!</p>
                </div>
            ) : (
                <div className="notif-list">
                    {filtered.map((notif) => (
                        <div
                            className={`notif-item ${notif.isRead ? "read" : "unread"}`}
                            key={notif.notificationId}
                        >
                            <div className="notif-dot-wrap">
                                {!notif.isRead && <span className="unread-dot" />}
                            </div>
                            <div className="notif-body">
                                <p className="notif-message">
                                    {notif.message || notif.content || "Notification"}
                                </p>
                                <span className="notif-time">
                                    {formatDateTime(notif.createdAt)}
                                </span>
                            </div>
                            <div className="notif-actions">
                                {!notif.isRead && (
                                    <button
                                        className="read-btn"
                                        onClick={() => handleMarkRead(notif.notificationId)}
                                        title="Mark as read"
                                    >
                                        ✓
                                    </button>
                                )}
                                <button
                                    className="del-btn"
                                    onClick={() => handleDelete(notif.notificationId)}
                                    title="Delete"
                                >
                                    🗑
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;
