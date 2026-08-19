import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FaUndo, FaTrashAlt, FaFilter, FaTimes, FaSearch, FaCheck } from "react-icons/fa";

import { searchAssets, deleteAsset } from "../../api/assetApi";
import { getArchivedAssetIds, restoreAssetId } from "../../utils/archiveHelper";
import { formatDate } from "../../utils/dateUtils";

import "./Archive.css";

const getFileBadge = (fileType) => {
    if (!fileType) return { icon: "📄", bg: "#f1f5f9", color: "#64748b", label: "FILE" };
    const t = fileType.toLowerCase();
    if (t.includes("pdf")) return { icon: "📕", bg: "#fef2f2", color: "#ef4444", label: "PDF" };
    if (t.startsWith("image")) return { icon: "🖼️", bg: "#f0fdf4", color: "#22c55e", label: "IMAGE" };
    if (t.includes("video") || t.includes("mp4")) return { icon: "🎬", bg: "#fff7ed", color: "#f97316", label: "VIDEO" };
    if (t.includes("audio") || t.includes("mp3")) return { icon: "🎵", bg: "#faf5ff", color: "#a855f7", label: "AUDIO" };
    if (t.includes("word") || t.includes("document") || t.includes("docx")) return { icon: "📝", bg: "#eff6ff", color: "#3b82f6", label: "DOC" };
    if (t.includes("zip") || t.includes("rar") || t.includes("tar")) return { icon: "🗄️", bg: "#fef3c7", color: "#d97706", label: "ZIP" };
    if (t.includes("sheet") || t.includes("excel")) return { icon: "📊", bg: "#f0fdf4", color: "#16a34a", label: "SHEET" };
    return { icon: "📄", bg: "#f8fafc", color: "#64748b", label: fileType.split("/")[1]?.toUpperCase() || "FILE" };
};

const Archive = () => {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");
    const [showFilterModal, setShowFilterModal] = useState(false);

    // Filters state
    const [fileTypeFilter, setFileTypeFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("all");
    const [sortBy, setSortBy] = useState("newest");

    useEffect(() => {
        loadArchivedAssets();
    }, []);

    const loadArchivedAssets = async () => {
        setLoading(true);
        try {
            const archivedIds = await getArchivedAssetIds();
            const res = await searchAssets({});
            const list = res.success ? (res.data || []) : [];

            // Filter assets: keep only those whose IDs are in archivedIds
            const archivedList = list.filter(a => archivedIds.includes(a.assetId));
            setAssets(archivedList);
            setSelectedIds([]);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load archive.");
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (id, title) => {
        const result = await Swal.fire({
            title: "Restore Asset?",
            text: `"${title}" will be restored back to your active asset lists.`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#16a34a",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, restore it",
        });

        if (!result.isConfirmed) return;

        try {
            await restoreAssetId(id);
            toast.success("Asset restored successfully.");
            loadArchivedAssets();
        } catch (err) {
            console.error(err);
            toast.error("Failed to restore asset.");
        }
    };

    const handleRestoreSelected = async () => {
        if (selectedIds.length === 0) return;

        const result = await Swal.fire({
            title: "Restore Selected?",
            text: `Restore ${selectedIds.length} selected asset(s) to active listings?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#16a34a",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, restore them",
        });

        if (!result.isConfirmed) return;

        try {
            await Promise.all(selectedIds.map(id => restoreAssetId(id)));
            toast.success("Selected assets restored.");
            loadArchivedAssets();
        } catch (err) {
            console.error(err);
            toast.error("Failed to restore some assets.");
        }
    };

    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return;

        const result = await Swal.fire({
            title: "Permanently Delete Selected?",
            text: `${selectedIds.length} selected asset(s) will be permanently deleted from database. This action cannot be undone!`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, delete them permanently",
        });

        if (!result.isConfirmed) return;

        try {
            await Promise.all(selectedIds.map(async (id) => {
                await restoreAssetId(id);
                await deleteAsset(id);
            }));
            toast.success("Selected assets permanently deleted.");
            loadArchivedAssets();
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete selected assets.");
        }
    };

    const handleDeletePermanent = async (id, title) => {
        const result = await Swal.fire({
            title: "Delete Permanently?",
            text: `"${title}" will be permanently deleted from the database! This action cannot be undone.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, delete permanently",
        });

        if (!result.isConfirmed) return;

        try {
            await restoreAssetId(id);
            await deleteAsset(id);
            toast.success("Asset deleted permanently.");
            loadArchivedAssets();
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete asset.");
        }
    };

    const toggleSelect = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(prev => prev.filter(x => x !== id));
        } else {
            setSelectedIds(prev => [...prev, id]);
        }
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === filtered.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filtered.map(a => a.assetId));
        }
    };

    const resetFilters = () => {
        setFileTypeFilter("all");
        setDateFilter("all");
        setSortBy("newest");
        setSearch("");
    };

    const activeFilterCount = (fileTypeFilter !== "all" ? 1 : 0) + (dateFilter !== "all" ? 1 : 0) + (sortBy !== "newest" ? 1 : 0);

    // Apply search and filters
    const filtered = assets.filter(a => {
        // Search query check
        const q = search.toLowerCase();
        const matchesSearch = !q || (
            a.title?.toLowerCase().includes(q) ||
            a.fileType?.toLowerCase().includes(q) ||
            a.uploadedBy?.toLowerCase().includes(q)
        );

        if (!matchesSearch) return false;

        // File Type Filter
        if (fileTypeFilter !== "all") {
            const ft = (a.fileType || "").toLowerCase();
            if (fileTypeFilter === "image" && !ft.startsWith("image")) return false;
            if (fileTypeFilter === "pdf" && !ft.includes("pdf")) return false;
            if (fileTypeFilter === "video" && !ft.includes("video") && !ft.includes("mp4")) return false;
            if (fileTypeFilter === "audio" && !ft.includes("audio") && !ft.includes("mp3")) return false;
            if (fileTypeFilter === "document" && !ft.includes("word") && !ft.includes("document") && !ft.includes("docx") && !ft.includes("text")) return false;
            if (fileTypeFilter === "archive" && !ft.includes("zip") && !ft.includes("rar") && !ft.includes("tar")) return false;
        }

        // Date Filter
        if (dateFilter !== "all" && a.uploadedAt) {
            const uploadTime = new Date(a.uploadedAt).getTime();
            const now = Date.now();
            const dayMs = 24 * 60 * 60 * 1000;
            if (dateFilter === "today" && (now - uploadTime) > dayMs) return false;
            if (dateFilter === "7days" && (now - uploadTime) > 7 * dayMs) return false;
            if (dateFilter === "30days" && (now - uploadTime) > 30 * dayMs) return false;
        }

        return true;
    }).sort((a, b) => {
        if (sortBy === "name-asc") return a.title.localeCompare(b.title);
        if (sortBy === "name-desc") return b.title.localeCompare(a.title);
        if (sortBy === "size-desc") return (b.fileSize || 0) - (a.fileSize || 0);
        if (sortBy === "oldest") return new Date(a.uploadedAt) - new Date(b.uploadedAt);
        // Default newest
        return new Date(b.uploadedAt) - new Date(a.uploadedAt);
    });

    return (
        <div className="archive-page">
            <div className="archive-header">
                <div>
                    <h1>Archive / Trash</h1>
                    <p>View, filter, and restore archived assets.</p>
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                    <button
                        className={`archive-filter-btn ${activeFilterCount > 0 ? "active" : ""}`}
                        onClick={() => setShowFilterModal(!showFilterModal)}
                    >
                        <FaFilter /> Filter {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
                    </button>
                    {selectedIds.length > 0 && (
                        <button
                            className="archive-delete-selected-btn"
                            onClick={handleDeleteSelected}
                        >
                            <FaTrashAlt /> Delete Selected ({selectedIds.length})
                        </button>
                    )}
                    <button
                        className="archive-restore-btn"
                        disabled={selectedIds.length === 0}
                        onClick={handleRestoreSelected}
                    >
                        <FaUndo /> Restore Selected {selectedIds.length > 0 ? `(${selectedIds.length})` : ""}
                    </button>
                </div>
            </div>

            {/* Filter Modal / Popover */}
            {showFilterModal && (
                <div className="archive-filter-popover">
                    <div className="filter-popover-header">
                        <h4>Filter Archived Assets</h4>
                        <button className="close-popover" onClick={() => setShowFilterModal(false)}><FaTimes /></button>
                    </div>
                    <div className="filter-popover-body">
                        <div className="filter-group">
                            <label>File Type</label>
                            <select value={fileTypeFilter} onChange={(e) => setFileTypeFilter(e.target.value)}>
                                <option value="all">All File Types</option>
                                <option value="image">Images</option>
                                <option value="pdf">PDF Documents</option>
                                <option value="document">Word / Text Documents</option>
                                <option value="video">Videos</option>
                                <option value="audio">Audio Files</option>
                                <option value="archive">Zip / Archives</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>Date Archived/Uploaded</label>
                            <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
                                <option value="all">All Time</option>
                                <option value="today">Today</option>
                                <option value="7days">Last 7 Days</option>
                                <option value="30days">Last 30 Days</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>Sort By</label>
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="name-asc">Name (A to Z)</option>
                                <option value="name-desc">Name (Z to A)</option>
                                <option value="size-desc">File Size (Largest)</option>
                            </select>
                        </div>
                    </div>
                    <div className="filter-popover-footer">
                        <button className="reset-btn" onClick={resetFilters}>Reset</button>
                        <button className="apply-btn" onClick={() => setShowFilterModal(false)}><FaCheck /> Done</button>
                    </div>
                </div>
            )}

            <div className="archive-toolbar">
                <div className="search-input-wrap">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        className="archive-search"
                        placeholder="Search archived assets by name, type, or uploader..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button className="clear-search-btn" onClick={() => setSearch("")}><FaTimes /></button>
                    )}
                </div>
                {activeFilterCount > 0 && (
                    <button className="clear-active-filters-link" onClick={resetFilters}>
                        Clear Filters ({activeFilterCount})
                    </button>
                )}
            </div>

            {loading ? (
                <div className="loading-state">Loading archive...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">📦</span>
                    <h3>{search || activeFilterCount > 0 ? "No archived assets match your criteria" : "Archive is empty"}</h3>
                    <p>{search || activeFilterCount > 0 ? "Try adjusting your search terms or filters." : "Archived assets will appear here when you move files to trash."}</p>
                    {(search || activeFilterCount > 0) && (
                        <button className="reset-filter-action-btn" onClick={resetFilters}>
                            Clear Filters & Search
                        </button>
                    )}
                </div>
            ) : (
                <div className="archive-table-wrap">
                    <table className="archive-table">
                        <thead>
                            <tr>
                                <th style={{ width: "40px" }}>
                                    <input
                                        type="checkbox"
                                        checked={filtered.length > 0 && selectedIds.length === filtered.length}
                                        onChange={toggleSelectAll}
                                    />
                                </th>
                                <th>Name</th>
                                <th>Type</th>
                                <th>Archived By</th>
                                <th>Archived At</th>
                                <th>Size</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((asset) => {
                                const isChecked = selectedIds.includes(asset.assetId);
                                const badge = getFileBadge(asset.fileType);
                                return (
                                    <tr key={asset.assetId} className={isChecked ? "selected-row" : ""}>
                                        <td>
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() => toggleSelect(asset.assetId)}
                                            />
                                        </td>
                                        <td className="archive-asset-name">
                                            <span style={{ marginRight: "8px" }}>{badge.icon}</span>
                                            {asset.title}
                                        </td>
                                        <td>
                                            <span className="file-badge-pill" style={{ background: badge.bg, color: badge.color }}>
                                                {badge.label}
                                            </span>
                                        </td>
                                        <td>{asset.uploadedBy || "System User"}</td>
                                        <td>{formatDate(asset.uploadedAt)}</td>
                                        <td>{(asset.fileSize / (1024 * 1024)).toFixed(2)} MB</td>
                                        <td>
                                            <div className="archive-row-actions">
                                                <button
                                                    className="icon-btn restore"
                                                    title="Restore Asset"
                                                    onClick={() => handleRestore(asset.assetId, asset.title)}
                                                >
                                                    <FaUndo /> Restore
                                                </button>
                                                <button
                                                    className="icon-btn delete"
                                                    title="Delete permanently"
                                                    onClick={() => handleDeletePermanent(asset.assetId, asset.title)}
                                                >
                                                    <FaTrashAlt />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Archive;
