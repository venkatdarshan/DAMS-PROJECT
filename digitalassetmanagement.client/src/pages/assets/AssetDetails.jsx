import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { getAssetById, downloadAssetFile, deleteAsset } from "../../api/assetApi";
import { getCurrentUser } from "../../api/authApi";
import { downloadAsset as recordDownload } from "../../api/downloadApi";
import { addFavorite, removeFavorite } from "../../api/favoriteApi";
import { formatDate } from "../../utils/dateUtils";
import ShareModal from "../../components/sharing/ShareModal";
import {
    FaArrowLeft,
    FaEye,
    FaDownload,
    FaEdit,
    FaHistory,
    FaTrash,
    FaShareAlt,
    FaFileAlt,
    FaHdd,
    FaCalendarAlt,
    FaTag,
    FaUser,
    FaMinus,
    FaSearchPlus,
    FaExpand,
    FaExpandArrowsAlt,
    FaStar,
    FaRegStar,
    FaEllipsisV
} from "react-icons/fa";
import "./AssetDetails.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "https://localhost:7267/api";

const AssetDetails = () => {

    const { id } = useParams();

    const navigate = useNavigate();
    const currentUser = getCurrentUser();

    const [asset, setAsset] = useState(null);
    const [zoomLevel, setZoomLevel] = useState(1);
    const [showTopMenu, setShowTopMenu] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success("Asset link copied to clipboard!");
        setShowTopMenu(false);
    };

    useEffect(() => {
        loadAsset();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const loadAsset = async () => {

        try {

            const response = await getAssetById(id);

            setAsset(response);

        }
        catch (error) {

            console.log(error);

            toast.error("Failed to load asset.");

        }

    };

    const toggleFavorite = async () => {
        try {
            if (asset.isFavorite) {
                await removeFavorite(asset.assetId);
                setAsset(prev => ({ ...prev, isFavorite: false }));
                toast.success("Removed from favorites.");
            } else {
                await addFavorite({ assetId: asset.assetId });
                setAsset(prev => ({ ...prev, isFavorite: true }));
                toast.success("Added to favorites.");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to update favorite status.");
        }
    };

    // Open File

    const handleOpenFile = () => {
        const previewableTypes = [
            "application/pdf",
            "text/plain",
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "image/svg+xml",
            "audio/mpeg",
            "audio/wav",
            "video/mp4",
            "video/webm"
        ];

        const isPreviewable = previewableTypes.includes(asset.fileType?.toLowerCase()) ||
                              asset.fileType?.startsWith("image/") ||
                              asset.fileType?.startsWith("video/") ||
                              asset.fileType?.startsWith("audio/");

        if (!isPreviewable) {
            toast.info("This file type cannot be previewed inline. Please download it instead.");
            return;
        }

        const token = localStorage.getItem("token");
        const url = `${API_BASE_URL}/assets/${asset.assetId}/open?token=${encodeURIComponent(token || "")}`;
        window.open(url, "_blank");
    };

    // Download File

    const handleDownload = async () => {

        try {

            // Record download history
            await recordDownload(asset.assetId);

            // Download file
            const blob = await downloadAssetFile(asset.assetId);

            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");

            a.href = url;

            a.download = asset.fileName;

            document.body.appendChild(a);

            a.click();

            a.remove();

            window.URL.revokeObjectURL(url);

            toast.success("Download started.");

        }
        catch (error) {

            console.log(error);

            toast.error("Download failed.");

        }

    };

    // Download History

    const handleDownloadHistory = () => {
        navigate(`/downloads/${asset.assetId}`);
    };

    const handleDelete = async () => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, delete it!"
        });

        if (result.isConfirmed) {
            try {
                await deleteAsset(asset.assetId);
                window.dispatchEvent(new Event("storage-update"));
                toast.success("Asset deleted successfully.");
                navigate("/assets");
            } catch (error) {
                console.error(error);
                toast.error(error?.message || "Failed to delete asset.");
            }
        }
    };

    const handleShare = () => {
        setShowShareModal(true);
    };

    if (!asset) {

        return (

            <div className="asset-details-loading">

                Loading...

            </div>

        );

    }

    const isImage = asset.fileType?.startsWith("image");

    return (

        <div className="asset-details-page">

            <div className="details-header">
                <button
                    className="back-btn"
                    onClick={() => navigate("/assets")}
                    style={{ background: "transparent", color: "#1e293b", border: "none", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600", fontSize: "16px" }}
                >
                    <FaArrowLeft /> Back to Assets
                </button>
            </div>

            <div className="details-card">

                {/* Preview Section */}
                <div className="details-preview" style={{ position: "relative" }}>
                    <div
                        className="preview-box"
                        onClick={handleOpenFile}
                    >
                        {
                            isImage ?
                                <img
                                    src={`https://localhost:7267${asset.filePath}`}
                                    alt={asset.title}
                                    className="preview-image"
                                    style={{ transform: `scale(${zoomLevel})`, transition: "transform 0.2s ease" }}
                                />
                                :
                                <div className="doc-preview-card" style={{ transform: `scale(${zoomLevel})`, transition: "transform 0.2s ease" }}>
                                    <svg width="100" height="120" viewBox="0 0 150 180" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M10 0H100L150 50V170C150 175.523 145.523 180 140 180H10C4.47715 180 0 175.523 0 170V10C0 4.47715 4.47715 0 10 0Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2"/>
                                        <path d="M100 0V50H150L100 0Z" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="2"/>
                                        <path d="M75 75C68 75 60 78 55 83C48 89 45 96 48 102C51 108 58 110 65 105C72 100 80 88 85 82C92 78 100 75 105 78C110 81 110 88 103 93C98 97 88 98 80 95C78 92 76 85 75 75Z" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
                                        <text x="75" y="150" fill="#1E293B" fontSize="28" fontWeight="bold" textAnchor="middle">PDF</text>
                                    </svg>
                                </div>
                        }
                    </div>
                    <div className="preview-controls-bar">
                        <button className="control-btn" title="Zoom Out" onClick={() => setZoomLevel(prev => Math.max(prev - 0.25, 0.5))}><FaMinus /></button>
                        <button className="control-btn" title="Zoom In" onClick={() => setZoomLevel(prev => Math.min(prev + 0.25, 2.5))}><FaSearchPlus /></button>
                        <button className="control-btn" title="Reset Zoom" onClick={() => setZoomLevel(1)}><FaExpandArrowsAlt /></button>
                        <button className="control-btn" title="Open Full View" onClick={handleOpenFile}><FaExpand /></button>
                    </div>
                </div>

                {/* Asset Information */}
                <div className="details-info">
                    <div className="details-info-header">
                        <h1>{asset.title}</h1>
                        <div className="info-actions-top" style={{ position: "relative" }}>
                            <button
                                className={`top-favorite-btn ${asset.isFavorite ? 'active' : ''}`}
                                onClick={toggleFavorite}
                                title={asset.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                            >
                                {asset.isFavorite ? <FaStar /> : <FaRegStar />}
                            </button>
                            <button className="top-more-btn" onClick={() => setShowTopMenu(!showTopMenu)}>
                                <FaEllipsisV />
                            </button>
                            {showTopMenu && (
                                <div className="details-top-dropdown-menu" style={{ position: "absolute", top: "100%", right: 0, background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", zIndex: 50, minWidth: "160px", padding: "6px 0", marginTop: "4px" }}>
                                    <button style={{ display: "block", width: "100%", padding: "8px 16px", background: "none", border: "none", textAlign: "left", fontSize: "0.88rem", cursor: "pointer", color: "#334155" }} onClick={handleCopyLink}>🔗 Copy Link</button>
                                    <button style={{ display: "block", width: "100%", padding: "8px 16px", background: "none", border: "none", textAlign: "left", fontSize: "0.88rem", cursor: "pointer", color: "#334155" }} onClick={() => { setShowTopMenu(false); handleShare(); }}>📤 Share</button>
                                    <button style={{ display: "block", width: "100%", padding: "8px 16px", background: "none", border: "none", textAlign: "left", fontSize: "0.88rem", cursor: "pointer", color: "#334155" }} onClick={() => { setShowTopMenu(false); handleDownload(); }}>📥 Download</button>
                                    {(currentUser?.role === "Admin" || currentUser?.userId === asset.userId) && (
                                        <button style={{ display: "block", width: "100%", padding: "8px 16px", background: "none", border: "none", textAlign: "left", fontSize: "0.88rem", cursor: "pointer", color: "#dc2626" }} onClick={() => { setShowTopMenu(false); handleDelete(); }}>🗑️ Delete</button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                    <p className="description">
                        {asset.description || "No description available."}
                    </p>

                    <div className="asset-badge">
                        <span className="badge-type">
                            {asset.fileType?.split("/")[1]?.toUpperCase() || "PDF"}
                        </span>
                        <span className="badge-size">
                            {(asset.fileSize / 1024).toFixed(2)} KB
                        </span>
                    </div>

                    <div className="details-table">
                        <div className="details-row">
                            <div className="details-label">
                                <FaFileAlt style={{ color: "#3b82f6" }} /> File Name
                            </div>
                            <div className="details-value">{asset.fileName}</div>
                        </div>
                        <div className="details-row">
                            <div className="details-label">
                                <FaFileAlt style={{ color: "#8b5cf6" }} /> File Type
                            </div>
                            <div className="details-value">{asset.fileType}</div>
                        </div>
                        <div className="details-row">
                            <div className="details-label">
                                <FaHdd style={{ color: "#64748b" }} /> File Size
                            </div>
                            <div className="details-value">{(asset.fileSize / 1024).toFixed(2)} KB</div>
                        </div>
                        <div className="details-row">
                            <div className="details-label">
                                <FaCalendarAlt style={{ color: "#64748b" }} /> Uploaded Date
                            </div>
                            <div className="details-value">{formatDate(asset.uploadedAt)}</div>
                        </div>
                        <div className="details-row">
                            <div className="details-label">
                                <FaTag style={{ color: "#10b981" }} /> Category
                            </div>
                            <div className="details-value">{asset.categoryName || "-"}</div>
                        </div>
                        <div className="details-row">
                            <div className="details-label">
                                <FaUser style={{ color: "#64748b" }} /> Uploaded By
                            </div>
                            <div className="details-value">{asset.uploadedBy || "-"}</div>
                        </div>
                        <div className="details-row">
                            <div className="details-label">
                                <span style={{ color: "#64748b", fontWeight: 700 }}>#</span> Asset ID
                            </div>
                            <div className="details-value">{asset.assetId}</div>
                        </div>
                    </div>

                    <div className="action-buttons">
                        <button
                            className="details-open-btn"
                            onClick={handleOpenFile}
                            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                        >
                            <FaEye style={{ marginRight: "8px" }} /> Open
                        </button>

                        <button
                            className="details-download-btn"
                            onClick={handleDownload}
                        >
                            <FaDownload style={{ marginRight: "8px" }} /> Download
                        </button>

                        {(currentUser?.role === "Admin" || currentUser?.userId === asset.userId) && (
                            <button
                                className="details-edit-btn"
                                onClick={() =>
                                    navigate(`/assets/edit/${asset.assetId}`)
                                }
                            >
                                <FaEdit style={{ marginRight: "8px" }} /> Edit
                            </button>
                        )}

                        {(currentUser?.role === "Admin" || currentUser?.userId === asset.userId) && (
                            <button
                                className="details-versions-btn"
                                onClick={() =>
                                    navigate(`/assetversions/${asset.assetId}`)
                                }
                            >
                                <FaHistory style={{ marginRight: "8px" }} /> Versions
                            </button>
                        )}

                        <button
                            className="details-history-btn"
                            onClick={handleDownloadHistory}
                        >
                            <FaDownload style={{ marginRight: "8px" }} /> Downloads
                        </button>

                        {(currentUser?.role === "Admin" || currentUser?.userId === asset.userId) && (
                            <button
                                className="details-share-btn"
                                onClick={handleShare}
                            >
                                <FaShareAlt style={{ marginRight: "8px" }} /> Share
                            </button>
                        )}

                        <button
                            className={`details-favorite-btn ${asset.isFavorite ? 'active' : ''}`}
                            onClick={toggleFavorite}
                        >
                            <FaStar style={{ marginRight: "8px" }} /> Favorite
                        </button>

                        {(currentUser?.role === "Admin" || currentUser?.userId === asset.userId) && (
                            <button
                                className="details-delete-btn"
                                onClick={handleDelete}
                            >
                                <FaTrash style={{ marginRight: "8px" }} /> Delete
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Rich Share Modal Component */}
            {showShareModal && asset && (
                <ShareModal
                    asset={asset}
                    isOpen={showShareModal}
                    onClose={() => setShowShareModal(false)}
                    onSuccess={() => loadAsset()}
                />
            )}
        </div>
    );

};

export default AssetDetails;