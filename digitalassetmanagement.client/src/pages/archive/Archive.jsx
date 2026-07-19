import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FaUndo, FaTrashAlt, FaFilter } from "react-icons/fa";

import { searchAssets, deleteAsset } from "../../api/assetApi";
import { getArchivedAssetIds, restoreAssetId } from "../../utils/archiveHelper";
import { formatDate } from "../../utils/dateUtils";

import "./Archive.css";

const Archive = () => {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");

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
            text: `Restore ${selectedIds.length} assets to active listings?`,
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
            // Remove from archive list first
            await restoreAssetId(id);
            // Then call backend delete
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

    const filtered = assets.filter(a =>
        a.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="archive-page">
            <div className="archive-header">
                <div>
                    <h1>Archive</h1>
                    <p>View and restore archived assets.</p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button className="archive-filter-btn">
                        <FaFilter /> Filter
                    </button>
                    <button
                        className="archive-restore-btn"
                        disabled={selectedIds.length === 0}
                        onClick={handleRestoreSelected}
                    >
                        Restore Selected
                    </button>
                </div>
            </div>

            <div className="archive-toolbar">
                <input
                    type="text"
                    className="archive-search"
                    placeholder="Search archived assets..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="loading-state">Loading archive...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">📦</span>
                    <h3>{search ? "No archived assets match your search" : "Archive is empty"}</h3>
                    {!search && <p>Archived assets will appear here.</p>}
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
                                            📄 {asset.title}
                                        </td>
                                        <td>{asset.fileType.toUpperCase()}</td>
                                        <td>{asset.uploadedBy || "System User"}</td>
                                        <td>{formatDate(asset.uploadedAt)}</td>
                                        <td>{(asset.fileSize / (1024 * 1024)).toFixed(2)} MB</td>
                                        <td>
                                            <div className="archive-row-actions">
                                                <button
                                                    className="icon-btn restore"
                                                    title="Restore"
                                                    onClick={() => handleRestore(asset.assetId, asset.title)}
                                                >
                                                    <FaUndo />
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
