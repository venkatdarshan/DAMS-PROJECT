import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FaList, FaTh, FaEllipsisH, FaFolderPlus } from "react-icons/fa";
import {
    getAllFolders,
    getFolderById,
    createFolder,
    updateFolder,
    deleteFolder,
    emptyFolder,
    moveFolder,
    moveAssets
} from "../../api/folderApi";
import { searchAssets } from "../../api/assetApi";
import { formatDate } from "../../utils/dateUtils";
import "./Folders.css";

const Folders = () => {
    const navigate = useNavigate();

    const [foldersList, setFoldersList] = useState([]);
    const [currentFolderId, setCurrentFolderId] = useState(null);
    const [currentFolder, setCurrentFolder] = useState(null);
    const [breadcrumbs, setBreadcrumbs] = useState([]);
    const [assets, setAssets] = useState([]);
    const [allAssets, setAllAssets] = useState([]);

    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({ folderName: "", description: "" });
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState("");
    const [viewMode, setViewMode] = useState("list"); // "list" (default) or "grid"

    // Relocation states
    const [showMoveModal, setShowMoveModal] = useState(false);
    const [moveItem, setMoveItem] = useState(null);
    const [moveType, setMoveType] = useState("folder"); // "folder" or "assets"
    const [targetParentId, setTargetParentId] = useState("");
    const [moving, setMoving] = useState(false);
    const [selectedAssetIds, setSelectedAssetIds] = useState([]);

    // Dropdowns open state mapping
    const [openDropdownId, setOpenDropdownId] = useState(null);

    useEffect(() => {
        loadFolders();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentFolderId]);

    const loadFolders = async () => {
        setLoading(true);
        try {
            const response = await getAllFolders();
            const list = response.data || response;
            setFoldersList(Array.isArray(list) ? list : []);

            // Load all assets to calculate folder sizes
            const allAssetsRes = await searchAssets({});
            const assetsList = allAssetsRes.success ? (allAssetsRes.data || []) : [];
            setAllAssets(assetsList);

            if (currentFolderId) {
                const folderRes = await getFolderById(currentFolderId);
                const folderObj = folderRes.data || folderRes;
                setCurrentFolder(folderObj);
                setBreadcrumbs(folderObj.breadcrumbs || []);
                setAssets(assetsList.filter(a => a.folderId === currentFolderId));
            } else {
                setCurrentFolder(null);
                setBreadcrumbs([]);
                setAssets([]);
            }
            setSelectedAssetIds([]);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load folders.");
        } finally {
            setLoading(false);
        }
    };

    const openCreate = () => {
        setEditItem(null);
        setFormData({ folderName: "", description: "" });
        setShowModal(true);
    };

    const openEdit = (folder) => {
        setEditItem(folder);
        setFormData({
            folderName: folder.folderName || "",
            description: folder.description || "",
        });
        setShowModal(true);
        setOpenDropdownId(null);
    };

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.folderName.trim()) {
            toast.error("Folder name is required.");
            return;
        }
        setSubmitting(true);
        try {
            if (editItem) {
                await updateFolder(editItem.folderId, {
                    folderName: formData.folderName,
                    description: formData.description,
                    parentFolderId: editItem.parentFolderId
                });
                toast.success("Folder updated.");
            } else {
                await createFolder({
                    folderName: formData.folderName,
                    description: formData.description,
                    parentFolderId: currentFolderId || null
                });
                toast.success("Folder created.");
            }
            setShowModal(false);
            loadFolders();
        } catch (err) {
            console.error(err);
            toast.error("Operation failed.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        setOpenDropdownId(null);
        const result = await Swal.fire({
            title: "Delete Folder?",
            text: "This will remove the folder. Assets inside will not be deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e74c3c",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, delete it",
        });
        if (!result.isConfirmed) return;
        try {
            await deleteFolder(id);
            toast.success("Folder deleted.");
            loadFolders();
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete folder.");
        }
    };

    const handleEmptyFolder = async (id) => {
        setOpenDropdownId(null);
        const result = await Swal.fire({
            title: "Empty Folder?",
            text: "This will permanently delete all subfolders and assets inside this folder!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e74c3c",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, empty it",
        });
        if (!result.isConfirmed) return;
        try {
            await emptyFolder(id);
            toast.success("Folder emptied successfully.");
            loadFolders();
        } catch (err) {
            console.error(err);
            toast.error("Failed to empty folder.");
        }
    };

    const openMoveFolder = (folder) => {
        setMoveItem(folder);
        setMoveType("folder");
        setTargetParentId(folder.parentFolderId ? folder.parentFolderId.toString() : "");
        setShowMoveModal(true);
        setOpenDropdownId(null);
    };

    const openMoveSelectedAssets = () => {
        if (selectedAssetIds.length === 0) return;
        setMoveItem(selectedAssetIds);
        setMoveType("assets");
        setTargetParentId(currentFolderId ? currentFolderId.toString() : "");
        setShowMoveModal(true);
    };

    const handleMoveSubmit = async (e) => {
        e.preventDefault();
        setMoving(true);
        try {
            const destId = targetParentId ? Number(targetParentId) : null;
            if (moveType === "folder") {
                await moveFolder(moveItem.folderId, destId);
                toast.success("Folder relocated successfully.");
            } else {
                await moveAssets(moveItem, destId);
                toast.success("Assets relocated successfully.");
            }
            setShowMoveModal(false);
            loadFolders();
        } catch (err) {
            console.error(err);
            toast.error("Relocation failed.");
        } finally {
            setMoving(false);
        }
    };

    const getDescendants = (folderId, list) => {
        const children = list.filter(f => f.parentFolderId === folderId);
        let descendants = [...children];
        children.forEach(c => {
            descendants = [...descendants, ...getDescendants(c.folderId, list)];
        });
        return descendants;
    };

    const moveTargetOptions = foldersList.filter(f => {
        if (moveType === "folder" && moveItem) {
            const selfDesc = getDescendants(moveItem.folderId, foldersList);
            const selfDescIds = selfDesc.map(d => d.folderId);
            return f.folderId !== moveItem.folderId && !selfDescIds.includes(f.folderId);
        }
        return true;
    });

    const subfolders = foldersList.filter(
        (f) => f.parentFolderId === (currentFolderId || null)
    );

    const filteredFolders = subfolders.filter((f) =>
        (f.folderName || "").toLowerCase().includes(search.toLowerCase())
    );

    const filteredAssets = assets.filter((a) =>
        (a.title || "").toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="folders-page">
            {/* Breadcrumbs Navigation */}
            <div className="folders-breadcrumbs" style={{ display: "flex", gap: "6px", alignItems: "center", marginBottom: "16px", fontSize: "0.95rem" }}>
                <span style={{ cursor: "pointer", color: "#16a34a", fontWeight: "600" }} onClick={() => setCurrentFolderId(null)}>Home</span>
                {breadcrumbs.map((b) => (
                    <React.Fragment key={b.folderId}>
                        <span style={{ color: "#9ca3af" }}>/</span>
                        <span style={{ cursor: "pointer", color: "#16a34a", fontWeight: "600" }} onClick={() => setCurrentFolderId(b.folderId)}>{b.folderName}</span>
                    </React.Fragment>
                ))}
                {currentFolder && (
                    <>
                        <span style={{ color: "#9ca3af" }}>/</span>
                        <span style={{ color: "#374151", fontWeight: "600" }}>{currentFolder.folderName}</span>
                    </>
                )}
            </div>

            <div className="folders-header">
                <div>
                    <h1>{currentFolder ? currentFolder.folderName : "Folders"}</h1>
                    <p>{currentFolder ? currentFolder.description || "Subfolder explorer" : "Organize your assets in folders and subfolders."}</p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                    {currentFolderId && (
                        <button
                            className="cancel-btn"
                            style={{ background: "#fee2e2", color: "#b91c1c" }}
                            onClick={() => handleEmptyFolder(currentFolderId)}
                        >
                            🗑️ Empty Folder
                        </button>
                    )}
                    <button className="add-btn" onClick={openCreate}>
                        <FaFolderPlus /> New Folder
                    </button>
                </div>
            </div>

            <div className="folders-toolbar">
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search folders..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="layout-toggle-buttons" style={{ display: "flex", gap: "6px", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "2px", background: "#f8fafc" }}>
                    <button
                        className={`toggle-view-btn ${viewMode === "list" ? "active" : ""}`}
                        onClick={() => setViewMode("list")}
                        style={{ background: viewMode === "list" ? "#ffffff" : "transparent", border: "none", borderRadius: "6px", padding: "6px 10px", color: viewMode === "list" ? "#16a34a" : "#64748b", cursor: "pointer" }}
                    >
                        <FaList />
                    </button>
                    <button
                        className={`toggle-view-btn ${viewMode === "grid" ? "active" : ""}`}
                        onClick={() => setViewMode("grid")}
                        style={{ background: viewMode === "grid" ? "#ffffff" : "transparent", border: "none", borderRadius: "6px", padding: "6px 10px", color: viewMode === "grid" ? "#16a34a" : "#64748b", cursor: "pointer" }}
                    >
                        <FaTh />
                    </button>
                </div>

                <span className="folder-count">
                    {filteredFolders.length} folder{filteredFolders.length !== 1 ? "s" : ""}
                    {currentFolderId ? ` • ${filteredAssets.length} asset${filteredAssets.length !== 1 ? "s" : ""}` : ""}
                </span>
            </div>

            {loading ? (
                <div className="loading-state">Loading folders...</div>
            ) : filteredFolders.length === 0 && filteredAssets.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">📁</span>
                    <h3>{search ? "No items match your search" : "No folders or files yet"}</h3>
                    {!search && <p>Create a subfolder to get started.</p>}
                </div>
            ) : (
                <>
                    {/* Folders View Mode: Table List Layout (Visual Mockup View 1) */}
                    {filteredFolders.length > 0 && viewMode === "list" && (
                        <div className="folders-table-wrap" style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden", marginBottom: "24px" }}>
                            <table className="folders-table" style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ background: "#f8fafc", borderBottom: "1.5px solid #e2e8f0", textAlign: "left" }}>
                                        <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569" }}>Name</th>
                                        <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569" }}>Description</th>
                                        <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569" }}>Asset Count</th>
                                        <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569" }}>Created At</th>
                                        <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569", textAlign: "right" }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredFolders.map((folder) => {
                                        // Calculate dynamic count of assets inside this folder
                                        const count = allAssets.filter(a => a.folderId === folder.folderId).length;
                                        return (
                                            <tr key={folder.folderId} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                                <td style={{ padding: "14px 18px", fontWeight: "600", color: "#1e293b", cursor: "pointer" }} onClick={() => setCurrentFolderId(folder.folderId)}>
                                                    <span style={{ fontSize: "1.2rem", marginRight: "8px" }}>📁</span>
                                                    {folder.folderName}
                                                </td>
                                                <td style={{ padding: "14px 18px", color: "#64748b", fontSize: "0.88rem" }}>{folder.description || "—"}</td>
                                                <td style={{ padding: "14px 18px", fontWeight: "600", color: "#1e293b" }}>{count}</td>
                                                <td style={{ padding: "14px 18px", color: "#64748b", fontSize: "0.88rem" }}>{formatDate(folder.createdAt)}</td>
                                                <td style={{ padding: "14px 18px", textAlign: "right", position: "relative" }}>
                                                    <button
                                                        className="icon-btn"
                                                        onClick={() => setOpenDropdownId(openDropdownId === folder.folderId ? null : folder.folderId)}
                                                    >
                                                        <FaEllipsisH />
                                                    </button>
                                                    {openDropdownId === folder.folderId && (
                                                        <div className="folder-actions-dropdown" style={{ position: "absolute", right: "18px", top: "42px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", boxShadow: "0 4px 12px rgba(0,0,0,0.15)", zIndex: 100, display: "flex", flexDirection: "column", padding: "4px 0" }}>
                                                            <button style={{ padding: "8px 16px", background: "none", border: "none", fontSize: "0.85rem", textLeft: "left", cursor: "pointer", color: "#334155" }} onClick={() => openMoveFolder(folder)}>Move Parent</button>
                                                            <button style={{ padding: "8px 16px", background: "none", border: "none", fontSize: "0.85rem", textLeft: "left", cursor: "pointer", color: "#334155" }} onClick={() => openEdit(folder)}>Edit Folder</button>
                                                            <button style={{ padding: "8px 16px", background: "none", border: "none", fontSize: "0.85rem", textLeft: "left", cursor: "pointer", color: "#dc2626" }} onClick={() => handleDelete(folder.folderId)}>Delete</button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Folders View Mode: Grid Layout */}
                    {filteredFolders.length > 0 && viewMode === "grid" && (
                        <div className="folders-grid" style={{ marginBottom: "32px" }}>
                            {filteredFolders.map((folder) => {
                                const count = allAssets.filter(a => a.folderId === folder.folderId).length;
                                return (
                                    <div
                                        className="folder-card"
                                        key={folder.folderId}
                                        onClick={() => setCurrentFolderId(folder.folderId)}
                                        style={{ cursor: "pointer" }}
                                    >
                                        <div className="folder-icon-wrap">
                                            <span className="folder-icon">📁</span>
                                        </div>
                                        <div className="folder-info">
                                            <h3 className="folder-name">{folder.folderName}</h3>
                                            <p className="folder-desc">
                                                {folder.description || "No description"}
                                            </p>
                                            <span className="folder-date" style={{ fontWeight: "600", display: "block", marginBottom: "4px" }}>
                                                {count} asset{count !== 1 ? "s" : ""}
                                            </span>
                                            {folder.createdAt && (
                                                <span className="folder-date">
                                                    {formatDate(folder.createdAt)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="folder-actions" onClick={(e) => e.stopPropagation()}>
                                            <button className="icon-btn edit" onClick={() => openMoveFolder(folder)} title="Move Parent">📦</button>
                                            <button className="icon-btn edit" onClick={() => openEdit(folder)} title="Edit">✏️</button>
                                            <button className="icon-btn delete" onClick={() => handleDelete(folder.folderId)} title="Delete">🗑️</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Active Folder Assets List */}
                    {currentFolderId && filteredAssets.length > 0 && (
                        <div className="assets-table-card" style={{ background: "#ffffff", padding: "20px", borderRadius: "14px", border: "1px solid #e5e7eb" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                                <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "#1a1a2e", margin: 0 }}>Assets inside folder</h3>
                                <button
                                    className="add-btn"
                                    style={{ padding: "6px 14px", fontSize: "0.85rem" }}
                                    disabled={selectedAssetIds.length === 0}
                                    onClick={openMoveSelectedAssets}
                                >
                                    Relocate Selected Assets
                                </button>
                            </div>
                            <table className="assets-table" style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ borderBottom: "1px solid #e5e7eb", textAlign: "left" }}>
                                        <th style={{ padding: "10px" }}>
                                            <input
                                                type="checkbox"
                                                checked={filteredAssets.length > 0 && filteredAssets.every(a => selectedAssetIds.includes(a.assetId))}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedAssetIds(filteredAssets.map(a => a.assetId));
                                                    } else {
                                                        setSelectedAssetIds([]);
                                                    }
                                                }}
                                            />
                                        </th>
                                        <th style={{ padding: "10px" }}>Asset Name</th>
                                        <th style={{ padding: "10px" }}>Type</th>
                                        <th style={{ padding: "10px" }}>Size</th>
                                        <th style={{ padding: "10px" }}>Uploaded</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAssets.map((asset) => {
                                        const isSelected = selectedAssetIds.includes(asset.assetId);
                                        return (
                                            <tr key={asset.assetId} style={{ borderBottom: "1px solid #f3f4f6", backgroundColor: isSelected ? "#f9fafb" : "" }}>
                                                <td style={{ padding: "10px" }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setSelectedAssetIds(prev => [...prev, asset.assetId]);
                                                            } else {
                                                                setSelectedAssetIds(prev => prev.filter(id => id !== asset.assetId));
                                                            }
                                                        }}
                                                    />
                                                </td>
                                                <td style={{ padding: "10px", fontWeight: "600", cursor: "pointer", color: "#16a34a" }} onClick={() => navigate(`/assets/details/${asset.assetId}`)}>
                                                    📄 {asset.title}
                                                </td>
                                                <td style={{ padding: "10px", fontSize: "0.85rem", color: "#6b7280" }}>{asset.fileType}</td>
                                                <td style={{ padding: "10px", fontSize: "0.85rem", color: "#6b7280" }}>{(asset.fileSize / 1024).toFixed(1)} KB</td>
                                                <td style={{ padding: "10px", fontSize: "0.85rem", color: "#6b7280" }}>{formatDate(asset.uploadedAt)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            {/* Folder Create/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editItem ? "Edit Folder" : "New Folder"}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Folder Name *</label>
                                <input
                                    type="text"
                                    name="folderName"
                                    value={formData.folderName}
                                    onChange={handleChange}
                                    placeholder="e.g. Project Assets"
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Optional description..."
                                    rows={3}
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="save-btn" disabled={submitting}>
                                    {submitting ? "Saving..." : editItem ? "Update" : "Create"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Relocation Move Modal */}
            {showMoveModal && (
                <div className="modal-overlay" onClick={() => setShowMoveModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Move {moveType === "folder" ? "Folder" : "Assets"}</h2>
                            <button className="modal-close" onClick={() => setShowMoveModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleMoveSubmit}>
                            <div className="form-group">
                                <label>Target Parent Folder</label>
                                <select
                                    className="form-field-select"
                                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1.5px solid #d1d5db" }}
                                    value={targetParentId}
                                    onChange={(e) => setTargetParentId(e.target.value)}
                                >
                                    <option value="">Home (Root)</option>
                                    {moveTargetOptions.map((f) => (
                                        <option key={f.folderId} value={f.folderId}>
                                            {f.folderName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="cancel-btn" onClick={() => setShowMoveModal(false)}>Cancel</button>
                                <button type="submit" className="save-btn" disabled={moving}>
                                    {moving ? "Relocating..." : "Move"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Folders;
