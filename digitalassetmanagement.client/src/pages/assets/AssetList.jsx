import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
    FaThLarge,
    FaThList,
    FaEllipsisV,
    FaAngleLeft,
    FaAngleRight,
    FaArrowLeft,
    FaFolder,
} from "react-icons/fa";

import { downloadAsset } from "../../api/downloadApi";
import {
    getAssets,
    deleteAsset,
    searchAssets
} from "../../api/assetApi";
import { getCategoryById } from "../../api/categoryApi";
import { getCurrentUser } from "../../api/authApi";
import { formatDate } from "../../utils/dateUtils";
import { getArchivedAssetIds, archiveAssetId } from "../../utils/archiveHelper";
import { getAllFolders, moveAssets } from "../../api/folderApi";
import ShareModal from "../../components/sharing/ShareModal";

import "./AssetList.css";

/* ── helpers ── */
const formatBytes = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1073741824).toFixed(2)} GB`;
};

const getCategoryClass = (name) => {
    if (!name) return "general";
    const n = name.toLowerCase();
    if (n.includes("market")) return "marketing";
    if (n.includes("project")) return "projects";
    if (n.includes("product")) return "product";
    if (n.includes("brand")) return "branding";
    if (n.includes("backup")) return "backup";
    return "general";
};

const renderFileThumbnail = (asset) => {
    const isImage = asset.fileType && asset.fileType.toLowerCase().startsWith("image/");
    if (isImage) {
        return (
            <img
                src={`https://localhost:7267${asset.filePath}`}
                alt={asset.title}
                className="file-thumbnail"
                onError={(e) => {
                    e.target.onerror = null;
                    e.target.outerHTML = `<div class="file-thumbnail">🖼️</div>`;
                }}
            />
        );
    }
    const t = asset.fileType ? asset.fileType.toLowerCase() : "";
    if (t.includes("pdf")) return <div className="file-thumbnail" style={{ color: "#ef4444" }}>📕</div>;
    if (t.includes("video")) return <div className="file-thumbnail" style={{ color: "#f97316" }}>🎬</div>;
    if (t.includes("word") || t.includes("document")) return <div className="file-thumbnail" style={{ color: "#3b82f6" }}>📝</div>;
    if (t.includes("sheet") || t.includes("excel")) return <div className="file-thumbnail" style={{ color: "#16a34a" }}>📊</div>;
    if (t.includes("zip") || t.includes("archive") || t.includes("compressed")) return <div className="file-thumbnail" style={{ color: "#8b5cf6" }}>📦</div>;
    return <div className="file-thumbnail" style={{ color: "#64748b" }}>📁</div>;
};

const formatFileTypeBadge = (mimeType) => {
    if (!mimeType) return "Unknown";
    const t = mimeType.toLowerCase();
    if (t.includes("pdf")) return "PDF";
    if (t.includes("word") || t.includes("officedocument.word") || t === "application/msword") return "Word";
    if (t.includes("excel") || t.includes("officedocument.spreadsheet") || t.includes("sheet")) return "Excel";
    if (t.startsWith("image/png")) return "PNG";
    if (t.startsWith("image/jpeg") || t.startsWith("image/jpg")) return "JPG";
    if (t.startsWith("image/gif")) return "GIF";
    if (t.startsWith("image/svg")) return "SVG";
    if (t.startsWith("image/")) return "Image";
    if (t.startsWith("video/")) return "Video";
    if (t.startsWith("audio/")) return "Audio";
    if (t.includes("zip") || t.includes("archive")) return "ZIP";
    return "Document";
};

const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
};

const AssetList = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const currentUser = getCurrentUser();

    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState(null);

    const [selectedAssets, setSelectedAssets] = useState([]);
    const [viewMode, setViewMode] = useState("list");

    const [showActionMenuId, setShowActionMenuId] = useState(null);

    const [paginationLimit, setPaginationLimit] = useState(12);
    const [currentPage, setCurrentPage] = useState(1);

    const [shareModalAsset, setShareModalAsset] = useState(null);
    const [showShareModal, setShowShareModal] = useState(false);

    useEffect(() => {
        fetchAssetData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.search]);

    const fetchAssetData = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams(location.search);
            const categoryIdParam = queryParams.get("categoryId") || queryParams.get("category");
            const searchParam = queryParams.get("search") || queryParams.get("q") || "";
            const typeParam = queryParams.get("type") || queryParams.get("fileType") || "";
            const folderIdParam = queryParams.get("folderId") || queryParams.get("folder") || "";
            const tagIdParam = queryParams.get("tagId") || queryParams.get("tag") || "";
            const sortParam = queryParams.get("sort") || queryParams.get("sortBy") || "";

            const archivedIds = await getArchivedAssetIds();

            if (categoryIdParam) {
                const numericCatId = Number(categoryIdParam);
                let catObj = null;
                if (!isNaN(numericCatId) && numericCatId > 0) {
                    try {
                        const catRes = await getCategoryById(numericCatId);
                        catObj = catRes.data || catRes;
                    } catch (catErr) {
                        console.error("Failed to load category info:", catErr);
                    }
                }
                setSelectedCategory(catObj || { categoryId: categoryIdParam, categoryName: `Category #${categoryIdParam}` });

                const payload = {
                    categoryId: !isNaN(numericCatId) ? numericCatId : null,
                    query: searchParam || null,
                    fileType: typeParam || null,
                    folderId: folderIdParam ? Number(folderIdParam) : null,
                    tagId: tagIdParam ? Number(tagIdParam) : null,
                    sortBy: sortParam || null,
                };

                const searchRes = await searchAssets(payload);
                let list = searchRes.success
                    ? (searchRes.data || searchRes.items || [])
                    : (Array.isArray(searchRes) ? searchRes : []);
                list = list.filter(a => !archivedIds.includes(a.assetId));
                list.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
                setAssets(list);
            } else if (searchParam || typeParam || folderIdParam || tagIdParam || sortParam) {
                setSelectedCategory(null);
                const payload = {
                    query: searchParam || null,
                    fileType: typeParam || null,
                    folderId: folderIdParam ? Number(folderIdParam) : null,
                    tagId: tagIdParam ? Number(tagIdParam) : null,
                    sortBy: sortParam || null,
                };

                const searchRes = await searchAssets(payload);
                let list = searchRes.success
                    ? (searchRes.data || searchRes.items || [])
                    : (Array.isArray(searchRes) ? searchRes : []);
                list = list.filter(a => !archivedIds.includes(a.assetId));
                list.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
                setAssets(list);
            } else {
                setSelectedCategory(null);
                const response = await getAssets();
                let result = Array.isArray(response) ? response : (response.data || []);
                result = result.filter(a => !archivedIds.includes(a.assetId));
                result.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
                setAssets(result);
            }

            setSelectedAssets([]);
            setCurrentPage(1);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load assets.");
        } finally {
            setLoading(false);
        }
    };

    const loadAssets = fetchAssetData;


    // ==========================
    // Delete Asset Action
    // ==========================
    const handleDeleteAsset = async (id) => {
        if (window.confirm("Are you sure you want to delete this asset?")) {
            try {
                await deleteAsset(id);
                window.dispatchEvent(new Event("storage-update"));
                toast.success("Asset deleted successfully");
                loadAssets();
            } catch (error) {
                console.error(error);
                toast.error("Delete failed");
            }
        }
    };

    // ==========================
    // Checkbox selection mapping
    // ==========================
    const handleSelectRow = (assetId) => {
        setSelectedAssets(prev =>
            prev.includes(assetId)
                ? prev.filter(id => id !== assetId)
                : [...prev, assetId]
        );
    };

    const handleSelectAllChange = (e) => {
        if (e.target.checked) {
            const pageIds = paginatedAssets.map(a => a.assetId);
            setSelectedAssets(prev => [...new Set([...prev, ...pageIds])]);
        } else {
            const pageIds = paginatedAssets.map(a => a.assetId);
            setSelectedAssets(prev => prev.filter(id => !pageIds.includes(id)));
        }
    };

    // ==========================
    // Action Row button handlers
    // ==========================
    const handleBatchDownload = async () => {
        if (selectedAssets.length === 0) return;
        try {
            const downloadPromises = selectedAssets.map(async (id) => {
                const asset = assets.find(a => a.assetId === id);
                if (asset) {
                    await downloadAsset(id);
                    window.open(`https://localhost:7267${asset.filePath}`, "_blank");
                }
            });
            await Promise.all(downloadPromises);
            toast.success("Batch downloads triggered");
            setSelectedAssets([]);
        } catch (err) {
            console.error(err);
            toast.error("Download trigger failed");
        }
    };

    const handleBatchDelete = async () => {
        if (selectedAssets.length === 0) return;
        if (window.confirm(`Are you sure you want to delete the ${selectedAssets.length} selected assets?`)) {
            try {
                const deletePromises = selectedAssets.map(id => deleteAsset(id));
                await Promise.all(deletePromises);
                window.dispatchEvent(new Event("storage-update"));
                toast.success("Selected assets deleted");
                setSelectedAssets([]);
                loadAssets();
            } catch (err) {
                console.error(err);
                toast.error("Batch delete failed");
            }
        }
    };

    const handleBatchShare = () => {
        if (selectedAssets.length === 0) return;
        const targetId = selectedAssets[0];
        const targetAsset = assets.find(a => a.assetId === targetId);
        if (targetAsset) {
            setShareModalAsset(targetAsset);
            setShowShareModal(true);
        }
    };

    const handleBatchMove = async () => {
        if (selectedAssets.length === 0) return;
        try {
            const foldersRes = await getAllFolders();
            const folderList = foldersRes.success ? (foldersRes.data || []) : (foldersRes || []);
            
            const inputOptions = {
                "": "Root Directory"
            };
            folderList.forEach(f => {
                inputOptions[f.folderId] = f.folderName;
            });

            const { value: selectedFolderId } = await Swal.fire({
                title: "Move Assets",
                input: "select",
                inputOptions: inputOptions,
                inputPlaceholder: "Select destination folder",
                showCancelButton: true,
                confirmButtonColor: "#1a5c38",
                cancelButtonColor: "#6c757d"
            });

            if (selectedFolderId !== undefined && selectedFolderId !== null) {
                const targetFolderId = selectedFolderId === "" ? null : Number(selectedFolderId);
                await moveAssets(selectedAssets, targetFolderId);
                toast.success("Assets moved successfully.");
                setSelectedAssets([]);
                loadAssets();
            }
        } catch (error) {
            console.error(error);
            toast.error(error?.message || "Failed to move assets.");
        }
    };

    const handleArchiveAsset = async (assetId, assetTitle) => {
        const result = await Swal.fire({
            title: "Archive Asset?",
            text: `"${assetTitle}" will be moved to the archive.`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#16a34a",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, archive it",
        });
        if (!result.isConfirmed) return;
        try {
            await archiveAssetId(assetId);
            toast.success("Asset archived successfully.");
            loadAssets();
        } catch (err) {
            console.error(err);
            toast.error("Failed to archive asset.");
        }
    };


    // ==========================
    // Pagination calculation
    // ==========================
    const totalCount = assets.length;
    const totalPages = Math.ceil(totalCount / paginationLimit) || 1;
    const startIndex = (currentPage - 1) * paginationLimit;
    const endIndex = Math.min(startIndex + paginationLimit, totalCount);
    const paginatedAssets = assets.slice(startIndex, endIndex);

    const isAllPageSelected = paginatedAssets.length > 0 && paginatedAssets.every(a => selectedAssets.includes(a.assetId));

    return (
        <div className="asset-page">

            {/* ── CATEGORY HEADER BANNER (When viewing a specific category) ── */}
            {selectedCategory && (
                <div className="category-view-banner">
                    <button className="back-to-categories-btn" onClick={() => navigate("/categories")}>
                        <FaArrowLeft /> Back to Categories
                    </button>
                    <div className="category-banner-header">
                        <div className="category-banner-title-group">
                            <div className="category-banner-icon">
                                <FaFolder />
                            </div>
                            <div>
                                <h1>Category: {selectedCategory.categoryName}</h1>
                                <p>{selectedCategory.description || `Assets belonging to the "${selectedCategory.categoryName}" category`}</p>
                            </div>
                        </div>
                        <span className="category-banner-count-badge">
                            {assets.length} asset{assets.length !== 1 ? "s" : ""}
                        </span>
                    </div>
                </div>
            )}

            {/* ── BATCH CONTROLS & PAGINATION ROW ── */}
            <div className="asset-actions-row">
                <div className="actions-left-group">
                    <span className="select-count-text">
                        {selectedAssets.length} selected
                    </span>
                    <button
                        className="batch-action-btn"
                        disabled={selectedAssets.length === 0}
                        onClick={handleBatchDownload}
                    >
                        Download
                    </button>
                    <button
                        className="batch-action-btn"
                        disabled={selectedAssets.length === 0}
                        onClick={handleBatchShare}
                    >
                        Share
                    </button>
                    <button
                        className="batch-action-btn"
                        disabled={selectedAssets.length === 0}
                        onClick={handleBatchMove}
                    >
                        Move
                    </button>
                    <button
                        className="batch-action-btn delete-btn"
                        disabled={selectedAssets.length === 0}
                        onClick={handleBatchDelete}
                    >
                        Delete
                    </button>
                </div>

                <div className="actions-right-group">
                    {/* View Switch Layout togglers */}
                    <div className="view-toggle-group">
                        <button
                            className={`view-toggle-btn ${viewMode === "list" ? "active" : ""}`}
                            onClick={() => setViewMode("list")}
                            title="List View"
                        >
                            <FaThList />
                        </button>
                        <button
                            className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
                            onClick={() => setViewMode("grid")}
                            title="Grid View"
                        >
                            <FaThLarge />
                        </button>
                    </div>

                    <span className="actions-divider-dot">•</span>

                    {/* Pagination indicators */}
                    <span className="pagination-stats-text">
                        Showing {totalCount > 0 ? startIndex + 1 : 0}–{endIndex} of {totalCount}
                    </span>

                    <button
                        className="pagination-arrow-btn"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    >
                        <FaAngleLeft />
                    </button>
                    <button
                        className="pagination-arrow-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    >
                        <FaAngleRight />
                    </button>
                </div>
            </div>

            {/* ── MAIN CONTENT (GRID VS LIST TABLE) ── */}
            {loading ? (
                <div className="loading-state" style={{ textAlign: "center", padding: "60px", color: "#64748b" }}>
                    Loading assets...
                </div>
            ) : selectedCategory && assets.length === 0 ? (
                <div className="empty-category-card">
                    <div className="empty-category-icon-wrap">
                        <FaFolder style={{ fontSize: "2.5rem", color: "#16a34a" }} />
                    </div>
                    <h3>No assets in this category</h3>
                    <p>This category doesn't contain any assets yet.</p>
                    <button className="back-to-categories-btn primary" onClick={() => navigate("/categories")}>
                        <FaArrowLeft /> Back to Categories
                    </button>
                </div>
            ) : viewMode === "list" ? (
                <div className="assets-table-card">
                    <table className="assets-table">
                        <thead>
                            <tr>
                                <th className="col-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={isAllPageSelected}
                                        onChange={handleSelectAllChange}
                                    />
                                </th>
                                <th>Name</th>
                                <th>Type</th>
                                <th>Category</th>
                                <th>Size</th>
                                <th>Uploaded By</th>
                                <th>Uploaded On</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedAssets.length > 0 ? (
                                paginatedAssets.map((asset) => {
                                    const sizeStr = formatBytes(asset.fileSize);
                                    const categoryClass = getCategoryClass(asset.categoryName);
                                    const isSelected = selectedAssets.includes(asset.assetId);

                                    return (
                                        <tr key={asset.assetId} style={{ backgroundColor: isSelected ? "#f8fafc" : "" }}>
                                            <td className="col-checkbox">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() => handleSelectRow(asset.assetId)}
                                                />
                                            </td>
                                            <td>
                                                <div className="file-name-cell">
                                                    {renderFileThumbnail(asset)}
                                                    <div className="file-text-details">
                                                        <span
                                                            className="file-title-bold"
                                                            onClick={() => navigate(`/assets/details/${asset.assetId}`)}
                                                        >
                                                            {asset.title}
                                                        </span>
                                                        <span className="file-type-sub">
                                                            {formatFileTypeBadge(asset.fileType)} • {asset.title.split(".").pop().toUpperCase()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="type-badge-pill">
                                                    {formatFileTypeBadge(asset.fileType)}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`category-pill-badge ${categoryClass}`}>
                                                    {asset.categoryName || "General"}
                                                </span>
                                            </td>
                                            <td>{sizeStr}</td>
                                            <td>
                                                <div className="uploader-cell">
                                                    <div className="uploader-avatar-circle" title={asset.uploadedBy}>
                                                        {getInitials(asset.uploadedBy)}
                                                    </div>
                                                    <span className="uploader-name-text">{asset.uploadedBy}</span>
                                                </div>
                                            </td>
                                            <td style={{ whiteSpace: "nowrap" }}>
                                                {formatDate(asset.uploadedAt)}
                                            </td>
                                            <td style={{ textAlign: "right" }}>
                                                <div className="actions-dropdown-container">
                                                    <button
                                                        className="row-action-trigger"
                                                        onClick={() => setShowActionMenuId(prev => prev === asset.assetId ? null : asset.assetId)}
                                                    >
                                                        <FaEllipsisV />
                                                    </button>
                                                    {showActionMenuId === asset.assetId && (
                                                        <div className="row-actions-dropdown">
                                                            <button onClick={() => navigate(`/assets/details/${asset.assetId}`)}>
                                                                View details
                                                            </button>
                                                            {(currentUser?.role === "Admin" || currentUser?.userId === asset.userId) && (
                                                                <>
                                                                    <button onClick={() => navigate(`/assets/edit/${asset.assetId}`)}>
                                                                        Edit asset
                                                                    </button>
                                                                    <button
                                                                        onClick={() => {
                                                                            handleArchiveAsset(asset.assetId, asset.title);
                                                                            setShowActionMenuId(null);
                                                                        }}
                                                                    >
                                                                        Archive asset
                                                                    </button>
                                                                    <button
                                                                        className="danger-item"
                                                                        onClick={() => {
                                                                            handleDeleteAsset(asset.assetId);
                                                                            setShowActionMenuId(null);
                                                                        }}
                                                                    >
                                                                        Delete asset
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                                        No assets found. Upload some to get started!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            ) : (
                /* Grid view Mode rendering */
                <div className="asset-grid">
                    {paginatedAssets.length > 0 ? (
                        paginatedAssets.map((asset) => (
                            <div key={asset.assetId} className="grid-item-card-wrapper" style={{ position: "relative" }}>
                                <div style={{ position: "absolute", top: "12px", left: "12px", zIndex: "10" }}>
                                    <input
                                        type="checkbox"
                                        checked={selectedAssets.includes(asset.assetId)}
                                        onChange={() => handleSelectRow(asset.assetId)}
                                        style={{ width: "16px", height: "16px", accentColor: "#1a5c38", cursor: "pointer" }}
                                    />
                                </div>
                                <div
                                    onClick={() => navigate(`/assets/details/${asset.assetId}`)}
                                    style={{ cursor: "pointer" }}
                                >
                                    <div className="card shadow-sm border-0" style={{ borderRadius: "14px", overflow: "hidden", background: "#ffffff", border: "1px solid #e2e8f0" }}>
                                        <div style={{ height: "140px", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "1px solid #f1f5f9" }}>
                                            {renderFileThumbnail(asset)}
                                        </div>
                                        <div style={{ padding: "14px" }}>
                                            <h4 style={{ fontSize: "0.9rem", fontWeight: "600", color: "#0f172a", margin: "0 0 4px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                {asset.title}
                                            </h4>
                                            <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0 0 8px" }}>
                                                {formatFileTypeBadge(asset.fileType)} • {formatBytes(asset.fileSize)}
                                            </p>
                                            <span className={`category-pill-badge ${getCategoryClass(asset.categoryName)}`} style={{ fontSize: "0.7rem", padding: "2px 8px" }}>
                                                {asset.categoryName || "General"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={{ gridColumn: "span 4", textAlign: "center", padding: "40px", color: "#64748b" }}>
                            No assets found.
                        </div>
                    )}
                </div>
            )}

            {/* ── PAGINATION FOOTER ROW ── */}
            <div className="pagination-footer-row">
                <div className="limit-selector-group">
                    <span>Show</span>
                    <select
                        className="limit-select"
                        value={paginationLimit}
                        onChange={(e) => {
                            setPaginationLimit(Number(e.target.value));
                            setCurrentPage(1);
                        }}
                    >
                        <option value={12}>12</option>
                        <option value={24}>24</option>
                        <option value={48}>48</option>
                    </select>
                    <span>per page</span>
                </div>

                {totalPages > 1 && (
                    <ul className="pagination-pages-list">
                        <li>
                            <button
                                className="page-num-btn"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            >
                                <FaAngleLeft />
                            </button>
                        </li>

                        {/* Page Numbers */}
                        {Array.from({ length: totalPages }).map((_, idx) => {
                            const pageNum = idx + 1;
                            // Basic ellipsis formatting
                            if (
                                pageNum === 1 ||
                                pageNum === totalPages ||
                                (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)
                            ) {
                                return (
                                    <li key={idx}>
                                        <button
                                            className={`page-num-btn ${currentPage === pageNum ? "active" : ""}`}
                                            onClick={() => setCurrentPage(pageNum)}
                                        >
                                            {pageNum}
                                        </button>
                                    </li>
                                );
                            } else if (
                                pageNum === currentPage - 3 ||
                                pageNum === currentPage + 3
                            ) {
                                return (
                                    <li key={idx}>
                                        <span className="page-num-btn dots-btn">...</span>
                                    </li>
                                );
                            }
                            return null;
                        })}

                        <li>
                            <button
                                className="page-num-btn"
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            >
                                <FaAngleRight />
                            </button>
                        </li>
                    </ul>
                )}
            </div>

            {/* Share Modal Component */}
            {showShareModal && shareModalAsset && (
                <ShareModal
                    asset={shareModalAsset}
                    isOpen={showShareModal}
                    onClose={() => {
                        setShowShareModal(false);
                        setShareModalAsset(null);
                    }}
                    onSuccess={() => {
                        setSelectedAssets([]);
                        fetchAssetData();
                    }}
                />
            )}
        </div>
    );
};

export default AssetList;