import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FaStar, FaEye, FaDownload, FaShareAlt } from "react-icons/fa";

import { getFavorites, removeFavorite } from "../../api/favoriteApi";
import { openAssetFile, downloadAssetFile } from "../../api/assetApi";
import { shareAsset } from "../../api/shareApi";
import { formatDate } from "../../utils/dateUtils";
import { getArchivedAssetIds } from "../../utils/archiveHelper";
import "./Favorites.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "https://localhost:7267/api";

const Favorites = () => {
    const navigate = useNavigate();
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 8;

    useEffect(() => {
        loadFavorites();
    }, []);

    const loadFavorites = async () => {
        try {
            const response = await getFavorites();
            let list = response.data || response;
            const archivedIds = await getArchivedAssetIds();
            list = (Array.isArray(list) ? list : []).filter(a => !archivedIds.includes(a.assetId));
            setFavorites(list);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load favorites.");
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (assetId, assetTitle, e) => {
        if (e) e.stopPropagation();
        const result = await Swal.fire({
            title: "Remove from Favorites?",
            text: `"${assetTitle}" will be removed from your favorites.`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, remove it",
        });
        if (!result.isConfirmed) return;
        try {
            await removeFavorite(assetId);
            toast.success("Removed from favorites.");
            loadFavorites();
        } catch (err) {
            console.error(err);
            toast.error("Failed to remove favorite.");
        }
    };

    const handleOpenAsset = (assetId, e) => {
        if (e) e.stopPropagation();
        const token = localStorage.getItem("token");
        const url = `${API_BASE_URL}/assets/${assetId}/open?token=${encodeURIComponent(token || "")}`;
        window.open(url, "_blank");
    };

    const handleDownloadAsset = async (assetId, fileName, e) => {
        if (e) e.stopPropagation();
        try {
            const blob = await downloadAssetFile(assetId);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = fileName || "file";
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            toast.success("Download started.");
            
            // Refresh counts
            loadFavorites();
        } catch (err) {
            console.error(err);
            toast.error("Failed to download file.");
        }
    };

    const handleShareAsset = async (assetId, e) => {
        if (e) e.stopPropagation();
        const { value: userId } = await Swal.fire({
            title: "Share Asset",
            input: "number",
            inputLabel: "Enter User ID to share this asset with",
            inputPlaceholder: "User ID",
            showCancelButton: true,
            confirmButtonColor: "#7c3aed",
            cancelButtonColor: "#6c757d",
            inputValidator: (value) => {
                if (!value) {
                    return "You need to enter a User ID!";
                }
            }
        });

        if (userId) {
            try {
                await shareAsset({
                    assetId: assetId,
                    sharedWithUserId: Number(userId)
                });
                toast.success("Asset shared successfully.");
            } catch (error) {
                console.error(error);
                toast.error("Failed to share asset.");
            }
        }
    };

    const filtered = favorites.filter((f) =>
        (f.title || "").toLowerCase().includes(search.toLowerCase()) ||
        (f.fileName || "").toLowerCase().includes(search.toLowerCase())
    );

    // Pagination calculations
    const indexOfLastEntry = currentPage * entriesPerPage;
    const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
    const currentEntries = filtered.slice(indexOfFirstEntry, indexOfLastEntry);
    const totalPages = Math.ceil(filtered.length / entriesPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const renderFileThumbnail = (fav) => {
        const fileType = fav.fileType || "";
        const t = fileType.toLowerCase();

        if (t.startsWith("image")) {
            const token = localStorage.getItem("token");
            return (
                <img
                    src={`${API_BASE_URL}/Assets/preview/${fav.assetId}?token=${token || ""}`}
                    alt={fav.title}
                    className="fav-thumbnail-img"
                    onError={(e) => {
                        e.target.outerHTML = `<div class="fav-thumbnail-fallback">🖼️</div>`;
                    }}
                />
            );
        }

        if (t.includes("pdf")) return <div className="fav-thumbnail-fallback pdf">📕</div>;
        if (t.includes("video")) return <div className="fav-thumbnail-fallback video">🎬</div>;
        if (t.includes("word") || t.includes("document")) return <div className="fav-thumbnail-fallback word">📝</div>;
        if (t.includes("sheet") || t.includes("excel")) return <div className="fav-thumbnail-fallback excel">📊</div>;
        if (t.includes("zip") || t.includes("archive") || t.includes("compressed")) return <div className="fav-thumbnail-fallback zip">📦</div>;
        return <div className="fav-thumbnail-fallback generic">📄</div>;
    };

    return (
        <div className="favorites-page">
            <div className="favorites-header">
                <div>
                    <h1>Favorites</h1>
                    <p>Your favorite assets.</p>
                </div>
            </div>

            <div className="favorites-toolbar">
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search favorites..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                    }}
                />
                <span className="count-badge">{favorites.length} saved</span>
            </div>

            {loading ? (
                <div className="loading-state">Loading favorites...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">⭐</span>
                    <h3>{search ? "No favorites match your search" : "No favorites yet"}</h3>
                    {!search && <p>Go to any asset and click the star/heart to bookmark it here.</p>}
                </div>
            ) : (
                <>
                    <div className="favorites-grid-layout" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "20px" }}>
                        {currentEntries.map((fav) => (
                            <div
                                className="favorite-card-box"
                                key={fav.favoriteId}
                                onClick={() => navigate(`/assets/details/${fav.assetId}`)}
                                style={{
                                    background: "#ffffff",
                                    border: "1px solid #e2e8f0",
                                    borderRadius: "14px",
                                    overflow: "hidden",
                                    display: "flex",
                                    flexDirection: "column",
                                    cursor: "pointer",
                                    position: "relative",
                                    boxShadow: "0 2px 6px rgba(0,0,0,0.03)"
                                }}
                            >
                                {/* Gold Star Button top-right */}
                                <button
                                    className="fav-star-toggle-btn"
                                    onClick={(e) => handleRemove(fav.assetId, fav.title, e)}
                                    style={{
                                        position: "absolute",
                                        top: "12px",
                                        right: "12px",
                                        background: "#ffffff",
                                        border: "none",
                                        borderRadius: "50%",
                                        width: "32px",
                                        height: "32px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        color: "#f59e0b",
                                        boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                                        cursor: "pointer",
                                        zIndex: 10
                                    }}
                                >
                                    <FaStar />
                                </button>

                                {/* Thumbnail preview */}
                                <div className="fav-thumbnail-container" style={{ height: "140px", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "1px solid #f1f5f9", overflow: "hidden" }}>
                                    {renderFileThumbnail(fav)}
                                </div>

                                {/* Details footer */}
                                <div className="fav-details-info" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "6px" }}>
                                    <h3 style={{ fontSize: "0.92rem", fontWeight: "700", color: "#1e293b", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                        {fav.title}
                                    </h3>
                                    <span style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: "600" }}>
                                        {fav.fileType ? fav.fileType.toUpperCase() : "FILE"} • {fav.categoryName || "General"}
                                    </span>
                                    {fav.folderName && (
                                        <span style={{ fontSize: "0.78rem", color: "#16a34a", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
                                            📁 {fav.folderName}
                                        </span>
                                    )}
                                    <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                                        Added on {formatDate(fav.addedDate || fav.createdAt || "2025-05-17T00:00:00Z")}
                                    </span>

                                    {/* Action Links: Open, Download, Share */}
                                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px", borderTop: "1px solid #f1f5f9", paddingTop: "8px" }}>
                                        <a 
                                            href={`${API_BASE_URL}/assets/${fav.assetId}/open?token=${encodeURIComponent(localStorage.getItem("token") || "")}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(e) => e.stopPropagation()}
                                            style={{ textDecoration: "none", color: "#4f46e5", fontSize: "0.8rem", cursor: "pointer", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}
                                        >
                                            <FaEye /> Open
                                        </a>
                                        <button 
                                            onClick={(e) => handleDownloadAsset(fav.assetId, fav.fileName, e)}
                                            style={{ background: "none", border: "none", color: "#16a34a", fontSize: "0.8rem", cursor: "pointer", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}
                                        >
                                            <FaDownload /> Get
                                        </button>
                                        <button 
                                            onClick={(e) => handleShareAsset(fav.assetId, e)}
                                            style={{ background: "none", border: "none", color: "#7c3aed", fontSize: "0.8rem", cursor: "pointer", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}
                                        >
                                            <FaShareAlt /> Share
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="table-footer-pagination" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px", borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                            <span className="showing-entries-text" style={{ fontSize: "0.88rem", color: "#64748b" }}>
                                Showing {indexOfFirstEntry + 1} to {Math.min(indexOfLastEntry, filtered.length)} of {filtered.length} entries
                            </span>
                            <div className="paginator-buttons" style={{ display: "flex", gap: "6px" }}>
                                <button
                                    className="page-nav-btn"
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    style={{ padding: "6px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", background: "#ffffff", cursor: currentPage === 1 ? "not-allowed" : "pointer", opacity: currentPage === 1 ? 0.5 : 1 }}
                                >
                                    Previous
                                </button>
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i}
                                        className={`page-num-btn ${currentPage === i + 1 ? "active" : ""}`}
                                        onClick={() => handlePageChange(i + 1)}
                                        style={{
                                            padding: "6px 12px",
                                            border: "1px solid #cbd5e1",
                                            borderRadius: "6px",
                                            background: currentPage === i + 1 ? "#1a5c38" : "#ffffff",
                                            color: currentPage === i + 1 ? "#ffffff" : "#334155",
                                            cursor: "pointer"
                                        }}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                                <button
                                    className="page-nav-btn"
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    style={{ padding: "6px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", background: "#ffffff", cursor: currentPage === totalPages ? "not-allowed" : "pointer", opacity: currentPage === totalPages ? 0.5 : 1 }}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Favorites;
