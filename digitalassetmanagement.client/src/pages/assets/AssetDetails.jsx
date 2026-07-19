import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { getAssetById, downloadAssetFile, deleteAsset, openAssetFile } from "../../api/assetApi";
import { getCurrentUser } from "../../api/authApi";
import { downloadAsset as recordDownload } from "../../api/downloadApi";
import { shareAsset } from "../../api/shareApi";
import { formatDate } from "../../utils/dateUtils";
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
    FaExpandArrowsAlt
} from "react-icons/fa";
import "./AssetDetails.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "https://localhost:7267/api";

const AssetDetails = () => {

    const { id } = useParams();

    const navigate = useNavigate();
    const currentUser = getCurrentUser();

    const [asset, setAsset] = useState(null);

    useEffect(() => {

        loadAsset();

    }, []);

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

    // Open File

    const handleOpenFile = () => {
        const token = localStorage.getItem("token");
        const API_BASE_URL = process.env.REACT_APP_API_URL || "https://localhost:7267/api";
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

    const handleShare = async () => {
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
                    assetId: asset.assetId,
                    sharedWithUserId: Number(userId)
                });
                toast.success("Asset shared successfully.");
            } catch (error) {
                console.error(error);
                toast.error(error?.message || "Failed to share asset.");
            }
        }
    };

    if (!asset) {

        return (

            <div className="asset-details-loading">

                Loading...

            </div>

        );

    }

    const isImage = asset.fileType?.startsWith("image");

    const isPdf = asset.fileType?.includes("pdf");
    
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
                <button className="actions-dropdown-btn">••• Actions</button>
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
                                />
                                :
                                <div className="doc-preview-card">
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
                        <button className="control-btn"><FaMinus /></button>
                        <button className="control-btn"><FaSearchPlus /></button>
                        <button className="control-btn"><FaExpand /></button>
                        <button className="control-btn"><FaExpandArrowsAlt /></button>
                    </div>
                </div>

                {/* Asset Information */}
                <div className="details-info">
                    <h1>{asset.title}</h1>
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
                        <a
                            href={`${API_BASE_URL}/assets/${asset.assetId}/open?token=${encodeURIComponent(localStorage.getItem("token") || "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="details-open-btn"
                            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                        >
                            <FaEye style={{ marginRight: "8px" }} /> Open
                        </a>

                        <button
                            className="details-download-btn"
                            onClick={handleDownload}
                        >
                            <FaDownload style={{ marginRight: "8px" }} /> Download
                        </button>

                        {(currentUser?.role === "Admin" || currentUser?.userId === asset.userId) && (
                            <>
                                <button
                                    className="details-edit-btn"
                                    onClick={() =>
                                        navigate(`/assets/edit/${asset.assetId}`)
                                    }
                                >
                                    <FaEdit style={{ marginRight: "8px" }} /> Edit
                                </button>

                                <button
                                    className="details-versions-btn"
                                    onClick={() =>
                                        navigate(`/assetversions/${asset.assetId}`)
                                    }
                                >
                                    <FaHistory style={{ marginRight: "8px" }} /> Versions
                                </button>
                            </>
                        )}

                        <button
                            className="details-history-btn"
                            onClick={handleDownloadHistory}
                        >
                            <FaDownload style={{ marginRight: "8px" }} /> Downloads
                        </button>

                        {(currentUser?.role === "Admin" || currentUser?.userId === asset.userId) && (
                            <>
                                <button
                                    className="details-share-btn"
                                    onClick={handleShare}
                                >
                                    <FaShareAlt style={{ marginRight: "8px" }} /> Share
                                </button>

                                <button
                                    className="details-delete-btn"
                                    onClick={handleDelete}
                                >
                                    <FaTrash style={{ marginRight: "8px" }} /> Delete
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

        </div>

    );

};

export default AssetDetails;