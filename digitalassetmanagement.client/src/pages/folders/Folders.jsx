import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
    FaFolder,
    FaFolderPlus,
    FaList,
    FaThLarge,
    FaSearch,
    FaTimes,
    FaArrowRight,
    FaEdit,
    FaTrash,
    FaExchangeAlt,
    FaChevronRight,
    FaHome,
    FaFileAlt,
} from "react-icons/fa";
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
                toast.success("Folder updated successfully.");
            } else {
                await createFolder({
                    folderName: formData.folderName,
                    description: formData.description,
                    parentFolderId: currentFolderId || null
                });
                toast.success("Folder created successfully.");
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
        const result = await Swal.fire({
            title: "Delete Folder?",
            text: "This will remove the folder. Assets inside will not be deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#64748b",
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
        const result = await Swal.fire({
            title: "Empty Folder?",
            text: "This will permanently delete all subfolders and assets inside this folder!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#64748b",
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
            <div className="folders-breadcrumbs">
                <span className="crumb-link" onClick={() => setCurrentFolderId(null)}>
                    <FaHome style={{ marginRight: "4px" }} /> Home
                </span>
                {breadcrumbs.map((b) => (
                    <React.Fragment key={b.folderId}>
                        <FaChevronRight className="crumb-separator" />
                        <span className="crumb-link" onClick={() => setCurrentFolderId(b.folderId)}>
                            {b.folderName}
                        </span>
                    </React.Fragment>
                ))}
                {currentFolder && (
                    <>
                        <FaChevronRight className="crumb-separator" />
                        <span className="crumb-current">{currentFolder.folderName}</span>
                    </>
                )}
            </div>

            {/* Page Header */}
            <div className="folders-header">
                <div>
                    <h1>{currentFolder ? currentFolder.folderName : "Folders"}</h1>
                    <p>{currentFolder ? currentFolder.description || "Explore subfolders and contained assets." : "Organize your assets in folders and subfolders."}</p>
                </div>
                <div className="header-actions-group">
                    {currentFolderId && (
                        <button className="empty-btn" onClick={() => handleEmptyFolder(currentFolderId)}>
                            <FaTrash /> Empty Folder
                        </button>
                    )}
                    <button className="add-category-btn" onClick={openCreate}>
                        <FaFolderPlus /> New Folder
                    </button>
                </div>
            </div>

            {/* Toolbar */}
            <div className="folders-toolbar">
                <div className="search-box-wrap">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search folders..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button className="clear-search-btn" onClick={() => setSearch("")}>
                            <FaTimes />
                        </button>
                    )}
                </div>

                <div className="view-toggle-group">
                    <button
                        className={`view-toggle-btn ${viewMode === "list" ? "active" : ""}`}
                        onClick={() => setViewMode("list")}
                        title="List View"
                    >
                        <FaList />
                    </button>
                    <button
                        className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
                        onClick={() => setViewMode("grid")}
                        title="Grid View"
                    >
                        <FaThLarge />
                    </button>
                </div>

                <span className="folder-count">
                    {filteredFolders.length} folder{filteredFolders.length !== 1 ? "s" : ""}
                    {currentFolderId ? ` • ${filteredAssets.length} asset${filteredAssets.length !== 1 ? "s" : ""}` : ""}
                </span>
            </div>

            {loading ? (
                <div className="loading-state">
                    <p>Loading folders...</p>
                </div>
            ) : filteredFolders.length === 0 && filteredAssets.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon-wrap">
                        <FaFolder />
                    </div>
                    <h3>{search ? "No items match your search" : "No folders created yet"}</h3>
                    <p>
                        {search
                            ? "Try searching with different keywords."
                            : "Create your first folder to organize files and assets."}
                    </p>
                    {!search && (
                        <button className="add-category-btn empty-action-btn" onClick={openCreate}>
                            <FaFolderPlus /> Create Folder
                        </button>
                    )}
                </div>
            ) : (
                <>
                    {/* Folders List Table View */}
                    {filteredFolders.length > 0 && viewMode === "list" && (
                        <div className="folders-table-wrap">
                            <table className="folders-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Description</th>
                                        <th>Asset Count</th>
                                        <th>Created At</th>
                                        <th style={{ textAlign: "right" }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredFolders.map((folder) => {
                                        const count = allAssets.filter(a => a.folderId === folder.folderId).length;
                                        return (
                                            <tr key={folder.folderId}>
                                                <td className="folder-name-cell" onClick={() => setCurrentFolderId(folder.folderId)}>
                                                    <div className="folder-icon-circle">
                                                        <FaFolder />
                                                    </div>
                                                    <span className="folder-title-text">{folder.folderName}</span>
                                                </td>
                                                <td className="folder-desc-cell">
                                                    {folder.description || <span className="no-desc">—</span>}
                                                </td>
                                                <td>
                                                    <span className={`count-pill ${count > 0 ? "has-assets" : ""}`}>
                                                        {count} asset{count !== 1 ? "s" : ""}
                                                    </span>
                                                </td>
                                                <td className="date-cell">
                                                    {formatDate(folder.createdAt)}
                                                </td>
                                                <td style={{ textAlign: "right" }}>
                                                    <div className="actions-group">
                                                        <button
                                                            className="action-link view"
                                                            title="Explore folder"
                                                            onClick={() => setCurrentFolderId(folder.folderId)}
                                                        >
                                                            View <FaArrowRight style={{ fontSize: "0.75rem" }} />
                                                        </button>
                                                        <button
                                                            className="action-link edit"
                                                            title="Move folder"
                                                            onClick={() => openMoveFolder(folder)}
                                                        >
                                                            <FaExchangeAlt /> Move
                                                        </button>
                                                        <button
                                                            className="action-link edit"
                                                            title="Edit folder"
                                                            onClick={() => openEdit(folder)}
                                                        >
                                                            <FaEdit /> Edit
                                                        </button>
                                                        <button
                                                            className="action-link delete"
                                                            title="Delete folder"
                                                            onClick={() => handleDelete(folder.folderId)}
                                                        >
                                                            <FaTrash />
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

                    {/* Folders Grid View */}
                    {filteredFolders.length > 0 && viewMode === "grid" && (
                        <div className="folders-grid">
                            {filteredFolders.map((folder) => {
                                const count = allAssets.filter(a => a.folderId === folder.folderId).length;
                                return (
                                    <div
                                        className="folder-card"
                                        key={folder.folderId}
                                        onClick={() => setCurrentFolderId(folder.folderId)}
                                    >
                                        <div className="folder-card-header">
                                            <div className="folder-icon-circle large">
                                                <FaFolder />
                                            </div>
                                            <span className={`count-pill ${count > 0 ? "has-assets" : ""}`}>
                                                {count} asset{count !== 1 ? "s" : ""}
                                            </span>
                                        </div>
                                        <div className="folder-info">
                                            <h3 className="folder-name">{folder.folderName}</h3>
                                            <p className="folder-desc">
                                                {folder.description || "No description provided."}
                                            </p>
                                            <span className="folder-date">
                                                Created {formatDate(folder.createdAt)}
                                            </span>
                                        </div>
                                        <div className="folder-actions" onClick={(e) => e.stopPropagation()}>
                                            <button className="card-action-btn" onClick={() => openMoveFolder(folder)} title="Move Parent">
                                                <FaExchangeAlt /> Move
                                            </button>
                                            <button className="card-action-btn" onClick={() => openEdit(folder)} title="Edit">
                                                <FaEdit /> Edit
                                            </button>
                                            <button className="card-action-btn delete" onClick={() => handleDelete(folder.folderId)} title="Delete">
                                                <FaTrash /> Delete
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Active Folder Assets List */}
                    {currentFolderId && filteredAssets.length > 0 && (
                        <div className="assets-table-card">
                            <div className="card-header-bar">
                                <h3>Assets inside folder</h3>
                                <button
                                    className="add-category-btn"
                                    style={{ padding: "6px 14px", fontSize: "0.85rem" }}
                                    disabled={selectedAssetIds.length === 0}
                                    onClick={openMoveSelectedAssets}
                                >
                                    Relocate Selected Assets
                                </button>
                            </div>
                            <table className="assets-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: "40px" }}>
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
                                        <th>Asset Name</th>
                                        <th>Type</th>
                                        <th>Size</th>
                                        <th>Uploaded</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAssets.map((asset) => {
                                        const isSelected = selectedAssetIds.includes(asset.assetId);
                                        return (
                                            <tr key={asset.assetId} className={isSelected ? "selected-row" : ""}>
                                                <td>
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
                                                <td className="asset-link-cell" onClick={() => navigate(`/assets/details/${asset.assetId}`)}>
                                                    <FaFileAlt style={{ color: "#16a34a", marginRight: "8px" }} />
                                                    <span>{asset.title}</span>
                                                </td>
                                                <td>{asset.fileType}</td>
                                                <td>{(asset.fileSize / 1024).toFixed(1)} KB</td>
                                                <td>{formatDate(asset.uploadedAt)}</td>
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
                            <button className="modal-close" onClick={() => setShowModal(false)}><FaTimes /></button>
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
                            <button className="modal-close" onClick={() => setShowMoveModal(false)}><FaTimes /></button>
                        </div>
                        <form onSubmit={handleMoveSubmit}>
                            <div className="form-group">
                                <label>Target Parent Folder</label>
                                <select
                                    className="form-field-select"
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
