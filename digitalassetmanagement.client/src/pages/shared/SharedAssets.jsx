import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
    FaShareAlt,
    FaSearch,
    FaUser,
    FaCalendarAlt,
    FaEye,
    FaTimes,
    FaDownload,
    FaTrash,
    FaLock,
    FaInbox,
    FaPaperPlane,
    FaBan,
    FaEdit,
    FaComment,
    FaExclamationTriangle,
} from "react-icons/fa";
import {
    getMySharedAssets,
    getSentSharedAssets,
    deleteShare,
    revokeShare,
    updateShare,
} from "../../api/shareApi";
import { getAssets, downloadAsset } from "../../api/assetApi";
import { formatDate } from "../../utils/dateUtils";
import ShareModal from "../../components/sharing/ShareModal";
import "./SharedAssets.css";

const formatBytes = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1073741824).toFixed(2)} GB`;
};

const getFileIcon = (fileType) => {
    if (!fileType) return { icon: "📄", bg: "#f1f5f9", color: "#64748b" };
    const t = fileType.toLowerCase();
    if (t.includes("pdf")) return { icon: "📕", bg: "#fef2f2", color: "#ef4444" };
    if (t.startsWith("image")) return { icon: "🖼️", bg: "#f0fdf4", color: "#22c55e" };
    if (t.includes("video")) return { icon: "🎬", bg: "#fff7ed", color: "#f97316" };
    if (t.includes("word") || t.includes("document") || t.includes("docx")) return { icon: "📝", bg: "#eff6ff", color: "#3b82f6" };
    if (t.includes("sheet") || t.includes("excel")) return { icon: "📊", bg: "#f0fdf4", color: "#16a34a" };
    if (t.includes("zip") || t.includes("archive")) return { icon: "📦", bg: "#fef3c7", color: "#d97706" };
    return { icon: "📄", bg: "#f8fafc", color: "#64748b" };
};

const formatFileTypeLabel = (fileType) => {
    if (!fileType) return "File";
    const t = fileType.toLowerCase();
    if (t.includes("pdf")) return "PDF";
    if (t.includes("word") || t.includes("document")) return "Word";
    if (t.includes("excel") || t.includes("sheet")) return "Excel";
    if (t.startsWith("image/png")) return "PNG";
    if (t.startsWith("image/jpeg") || t.startsWith("image/jpg")) return "JPG";
    if (t.startsWith("image/")) return "Image";
    if (t.startsWith("video/")) return "Video";
    if (t.includes("zip")) return "ZIP";
    return "Document";
};

const SharedAssets = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("received"); // "received" (Shared With Me) vs "sent" (Shared By Me)
    const [shared, setShared] = useState([]);
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Share Modal state
    const [showShareModal, setShowShareModal] = useState(false);
    const [selectedAssetToShare, setSelectedAssetToShare] = useState(null);

    // Edit Share Modal state
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingShare, setEditingShare] = useState(null);
    const [editPermission, setEditPermission] = useState("View");
    const [editExpiryOption, setEditExpiryOption] = useState("never");
    const [editCustomExpiry, setEditCustomExpiry] = useState("");
    const [updating, setUpdating] = useState(false);

    // Filter & Search states
    const [search, setSearch] = useState("");
    const [permFilter, setPermFilter] = useState("all");

    useEffect(() => {
        loadShared();
        loadAssets();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab]);

    const loadShared = async () => {
        try {
            setLoading(true);
            const response = activeTab === "received"
                ? await getMySharedAssets()
                : await getSentSharedAssets();

            const list = response.data || response.items || (Array.isArray(response) ? response : []);
            setShared(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error("Failed to load shared assets:", err);
            if (err?.response?.status === 404) {
                setShared([]);
            } else {
                toast.error("Failed to load shared assets.");
            }
        } finally {
            setLoading(false);
        }
    };

    const loadAssets = async () => {
        try {
            const response = await getAssets();
            const list = response.data || response.items || (Array.isArray(response) ? response : []);
            setAssets(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error("Failed to load assets:", err);
        }
    };

    const handleOpenShareModal = (assetObj = null) => {
        if (assetObj) {
            setSelectedAssetToShare(assetObj);
        } else if (assets.length > 0) {
            setSelectedAssetToShare(assets[0]);
        } else {
            toast.error("No assets available to share.");
            return;
        }
        setShowShareModal(true);
    };

    const handleRevokeShare = async (shareId) => {
        if (window.confirm("Are you sure you want to revoke access for this share? The recipient will lose access.")) {
            try {
                await revokeShare(shareId);
                toast.success("Share access revoked successfully.");
                loadShared();
            } catch (err) {
                console.error("Revoke share error:", err);
                toast.error(err?.response?.data?.message || "Failed to revoke share access.");
            }
        }
    };

    const handleDeleteShare = async (shareId) => {
        if (window.confirm("Are you sure you want to delete this share record?")) {
            try {
                await deleteShare(shareId);
                toast.success("Share record deleted.");
                loadShared();
            } catch (err) {
                console.error("Delete share error:", err);
                toast.error("Failed to delete share record.");
            }
        }
    };

    const handleOpenEditModal = (shareItem) => {
        setEditingShare(shareItem);
        setEditPermission(shareItem.permission || "View");
        if (!shareItem.expiresAt) {
            setEditExpiryOption("never");
            setEditCustomExpiry("");
        } else {
            setEditExpiryOption("custom");
            setEditCustomExpiry(new Date(shareItem.expiresAt).toISOString().split("T")[0]);
        }
        setShowEditModal(true);
    };

    const handleSaveEditShare = async (e) => {
        e.preventDefault();
        if (!editingShare) return;

        setUpdating(true);
        try {
            let expiresAt = null;
            if (editExpiryOption === "1day") {
                const d = new Date();
                d.setDate(d.getDate() + 1);
                expiresAt = d.toISOString();
            } else if (editExpiryOption === "7days") {
                const d = new Date();
                d.setDate(d.getDate() + 7);
                expiresAt = d.toISOString();
            } else if (editExpiryOption === "30days") {
                const d = new Date();
                d.setDate(d.getDate() + 30);
                expiresAt = d.toISOString();
            } else if (editExpiryOption === "custom" && editCustomExpiry) {
                expiresAt = new Date(editCustomExpiry).toISOString();
            }

            await updateShare(editingShare.shareId, {
                permission: editPermission,
                expiresAt: expiresAt,
                status: "Active",
            });

            toast.success("Share permission updated successfully.");
            setShowEditModal(false);
            loadShared();
        } catch (err) {
            console.error("Update share error:", err);
            toast.error(err?.response?.data?.message || "Failed to update share permission.");
        } finally {
            setUpdating(false);
        }
    };

    const handleDownload = async (item) => {
        const canDownload = item.permission === "Can Download" || item.permission === "Download" || item.permission === "Can Edit" || item.permission === "Edit";
        
        if (activeTab === "received" && !canDownload) {
            toast.warning("You do not have permission to download this asset (View Only access).");
            return;
        }

        try {
            await downloadAsset(item.assetId);
            if (item.filePath) {
                window.open(`http://localhost:5000${item.filePath}`, "_blank");
            }
            toast.success("Download initiated.");
        } catch (err) {
            console.error("Download error:", err);
            toast.error(err?.response?.data?.message || "Download failed. Permission denied.");
        }
    };

    const filtered = shared.filter((s) => {
        const q = search.toLowerCase();
        const matchesQuery = (
            (s.assetTitle || "").toLowerCase().includes(q) ||
            (s.fileName || "").toLowerCase().includes(q) ||
            (s.sharedBy || "").toLowerCase().includes(q) ||
            (s.sharedWith || "").toLowerCase().includes(q) ||
            (s.message || "").toLowerCase().includes(q)
        );

        if (!matchesQuery) return false;

        if (permFilter !== "all") {
            const p = (s.permission || "").toLowerCase();
            if (permFilter === "view" && !p.includes("view")) return false;
            if (permFilter === "download" && !p.includes("download")) return false;
            if (permFilter === "edit" && !p.includes("edit")) return false;
        }

        return true;
    });

    return (
        <div className="shared-page">
            <div className="shared-header">
                <div>
                    <h1>Shared Assets</h1>
                    <p>Manage and access assets shared across your team with fine-grained access control.</p>
                </div>
                {assets.length > 0 && (
                    <button className="add-share-btn" onClick={() => handleOpenShareModal()}>
                        <FaShareAlt /> Share Asset
                    </button>
                )}
            </div>

            {/* Tab Navigation */}
            <div className="shared-tabs-row">
                <button
                    className={`shared-tab-btn ${activeTab === "received" ? "active" : ""}`}
                    onClick={() => setActiveTab("received")}
                >
                    <FaInbox style={{ marginRight: "8px" }} /> Shared With Me
                </button>
                <button
                    className={`shared-tab-btn ${activeTab === "sent" ? "active" : ""}`}
                    onClick={() => setActiveTab("sent")}
                >
                    <FaPaperPlane style={{ marginRight: "8px" }} /> Shared By Me
                </button>
            </div>

            {/* Toolbar: Search + Filters */}
            <div className="shared-toolbar">
                <div className="search-box-wrap">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search shared assets by title, filename, user, or note..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button className="clear-search-btn" onClick={() => setSearch("")}>
                            <FaTimes />
                        </button>
                    )}
                </div>

                <div className="filter-group-inline">
                    <label>Permission:</label>
                    <select
                        className="perm-filter-select"
                        value={permFilter}
                        onChange={(e) => setPermFilter(e.target.value)}
                    >
                        <option value="all">All Permissions</option>
                        <option value="view">View Only</option>
                        <option value="download">Can Download</option>
                        <option value="edit">Can Edit</option>
                    </select>
                </div>

                <span className="count-badge">
                    {shared.length} shared asset{shared.length !== 1 ? "s" : ""}
                </span>
            </div>

            {loading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading shared assets...</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon-wrap">
                        <FaShareAlt />
                    </div>
                    <h3>
                        {search || permFilter !== "all"
                            ? "No matching shared assets found"
                            : activeTab === "received"
                            ? "No shared assets yet"
                            : "You haven't shared any assets yet"}
                    </h3>
                    <p>
                        {search || permFilter !== "all"
                            ? "Try adjusting your search query or filter settings."
                            : activeTab === "received"
                            ? "Assets shared with your account will appear here."
                            : "Select an asset from your repository to share with colleagues."}
                    </p>
                    {!search && permFilter === "all" && assets.length > 0 && (
                        <button className="add-share-btn empty-action-btn" onClick={() => handleOpenShareModal()}>
                            <FaShareAlt /> Share an Asset
                        </button>
                    )}
                </div>
            ) : (
                <div className="shared-table-wrap">
                    <table className="shared-table">
                        <thead>
                            <tr>
                                <th>Asset Name</th>
                                <th>Type</th>
                                <th>Size</th>
                                <th>{activeTab === "received" ? "Shared By" : "Shared With"}</th>
                                <th>Shared Date</th>
                                <th>Expiry Status</th>
                                <th>Permission</th>
                                <th>Status</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((item) => {
                                const fileInfo = getFileIcon(item.fileType);
                                const isViewOnly = item.permission === "View" || item.permission === "View Only";
                                const isRevoked = item.status === "Revoked";
                                const isExpired = item.status === "Expired" || (item.expiresAt && new Date(item.expiresAt) <= new Date());

                                return (
                                    <tr key={item.shareId || item.assetId} className={isRevoked || isExpired ? "row-inactive" : ""}>
                                        <td className="asset-cell">
                                            <span className="asset-icon" style={{ background: fileInfo.bg }}>
                                                {fileInfo.icon}
                                            </span>
                                            <div>
                                                <span className="asset-title-text">{item.assetTitle || "Untitled Asset"}</span>
                                                {item.fileName && (
                                                    <span className="asset-filename-sub">{item.fileName}</span>
                                                )}
                                                {item.message && (
                                                    <div className="share-note-tag">
                                                        <FaComment style={{ marginRight: "4px", fontSize: "0.68rem" }} />
                                                        "{item.message}"
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="type-badge-pill">
                                                {formatFileTypeLabel(item.fileType)}
                                            </span>
                                        </td>
                                        <td>
                                            <span className="size-text">
                                                {formatBytes(item.fileSize)}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="user-pill">
                                                <FaUser className="user-icon" />
                                                <span>
                                                    {activeTab === "received"
                                                        ? (item.sharedBy || `User #${item.sharedByUserId}`)
                                                        : (item.sharedWith || `User #${item.sharedWithUserId}`)}
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="date-cell">
                                                <FaCalendarAlt className="date-icon" />
                                                {formatDate(item.sharedAt)}
                                            </div>
                                        </td>
                                        <td>
                                            {item.expiresAt ? (
                                                <span className={`expiry-badge ${new Date(item.expiresAt) <= new Date() ? "expired" : "active"}`}>
                                                    {new Date(item.expiresAt) <= new Date() ? (
                                                        <><FaExclamationTriangle /> Expired</>
                                                    ) : (
                                                        `Until ${new Date(item.expiresAt).toLocaleDateString()}`
                                                    )}
                                                </span>
                                            ) : (
                                                <span className="expiry-badge never">Never Expires</span>
                                            )}
                                        </td>
                                        <td>
                                            <span className={`permission-badge ${item.permission ? item.permission.toLowerCase().replace(/\s+/g, '-') : 'view'}`}>
                                                <FaLock style={{ fontSize: "0.7rem", marginRight: "4px" }} />
                                                {item.permission || "View Only"}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-pill ${item.status ? item.status.toLowerCase() : 'active'}`}>
                                                {item.status || "Active"}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: "right" }}>
                                            <div className="shared-actions-group">
                                                <button
                                                    className="action-icon-btn view"
                                                    title="View Details"
                                                    onClick={() => navigate(`/assets/details/${item.assetId}`)}
                                                >
                                                    <FaEye /> View
                                                </button>

                                                {/* Download Button: Enabled ONLY if permission allows */}
                                                <button
                                                    className={`action-icon-btn download ${isViewOnly && activeTab === "received" ? "disabled" : ""}`}
                                                    title={isViewOnly && activeTab === "received" ? "View Only permission - Download not allowed" : "Download Asset"}
                                                    onClick={() => handleDownload(item)}
                                                    disabled={isViewOnly && activeTab === "received"}
                                                >
                                                    <FaDownload /> Download
                                                </button>

                                                {/* Sender Controls: Edit Permission & Revoke Access */}
                                                {activeTab === "sent" && item.shareId && (
                                                    <>
                                                        <button
                                                            className="action-icon-btn edit"
                                                            title="Edit Share Permission"
                                                            onClick={() => handleOpenEditModal(item)}
                                                        >
                                                            <FaEdit />
                                                        </button>

                                                        {item.status !== "Revoked" && (
                                                            <button
                                                                className="action-icon-btn revoke"
                                                                title="Revoke Share Access"
                                                                onClick={() => handleRevokeShare(item.shareId)}
                                                            >
                                                                <FaBan />
                                                            </button>
                                                        )}
                                                    </>
                                                )}

                                                {item.shareId && (
                                                    <button
                                                        className="action-icon-btn delete"
                                                        title="Delete Share Record"
                                                        onClick={() => handleDeleteShare(item.shareId)}
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Rich Share Modal Component */}
            {showShareModal && selectedAssetToShare && (
                <ShareModal
                    asset={selectedAssetToShare}
                    isOpen={showShareModal}
                    onClose={() => setShowShareModal(false)}
                    onSuccess={() => loadShared()}
                />
            )}

            {/* Edit Share Permission Modal */}
            {showEditModal && editingShare && (
                <div className="share-modal-overlay" onClick={() => setShowEditModal(false)}>
                    <div className="share-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="share-modal-header">
                            <div className="title-with-icon">
                                <div className="share-icon-badge">
                                    <FaEdit />
                                </div>
                                <div>
                                    <h2>Edit Share Permission</h2>
                                    <p className="subtitle">Update access permission or expiry date for {editingShare.sharedWith}.</p>
                                </div>
                            </div>
                            <button className="close-btn" onClick={() => setShowEditModal(false)}>
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleSaveEditShare} className="share-modal-form">
                            <div className="form-group">
                                <label className="form-label">Permission Access Level</label>
                                <div className="permission-options-grid">
                                    <div
                                        className={`perm-card ${editPermission === "View" ? "active" : ""}`}
                                        onClick={() => setEditPermission("View")}
                                    >
                                        <div className="perm-title">View Only</div>
                                        <div className="perm-desc">View & preview only. No download or edit.</div>
                                    </div>
                                    <div
                                        className={`perm-card ${editPermission === "Can Download" ? "active" : ""}`}
                                        onClick={() => setEditPermission("Can Download")}
                                    >
                                        <div className="perm-title">Can Download</div>
                                        <div className="perm-desc">View, preview, and download file.</div>
                                    </div>
                                    <div
                                        className={`perm-card ${editPermission === "Can Edit" ? "active" : ""}`}
                                        onClick={() => setEditPermission("Can Edit")}
                                    >
                                        <div className="perm-title">Can Edit</div>
                                        <div className="perm-desc">View, download, and edit metadata.</div>
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Expiration Setting</label>
                                <div className="expiry-row">
                                    <select
                                        className="expiry-select"
                                        value={editExpiryOption}
                                        onChange={(e) => setEditExpiryOption(e.target.value)}
                                    >
                                        <option value="never">Never Expires</option>
                                        <option value="1day">Expires in 24 Hours</option>
                                        <option value="7days">Expires in 7 Days</option>
                                        <option value="30days">Expires in 30 Days</option>
                                        <option value="custom">Custom Date</option>
                                    </select>
                                    {editExpiryOption === "custom" && (
                                        <input
                                            type="date"
                                            className="custom-date-picker"
                                            value={editCustomExpiry}
                                            onChange={(e) => setEditCustomExpiry(e.target.value)}
                                            required
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="share-modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowEditModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-submit" disabled={updating}>
                                    {updating ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SharedAssets;
