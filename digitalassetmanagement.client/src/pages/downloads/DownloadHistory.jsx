import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import DownloadCard from "../../components/downloads/DownloadCard";
import { getAllDownloads, getDownloadsByAsset } from "../../api/downloadApi";
import "./DownloadHistory.css";

// Backend AssetDownloadDto fields (camelCase):
//   downloadId, assetId, assetTitle, userId, userName, downloadedAt, ipAddress
// GET /api/AssetDownloads → { success, message, data: [...] }

const DownloadHistory = () => {
    const { assetId } = useParams();
    const [downloads, setDownloads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState(false);

    useEffect(() => {
        loadDownloads();
    }, [assetId]);

    const loadDownloads = async () => {
        setError(false);
        try {
            const response = assetId 
                ? await getDownloadsByAsset(Number(assetId))
                : await getAllDownloads();

            // Backend returns { success: true, data: [...] }
            if (response && response.success) {
                setDownloads(response.data || []);
            } else if (Array.isArray(response)) {
                // fallback: raw array
                setDownloads(response);
            } else {
                setDownloads([]);
            }
        } catch (err) {
            console.error("Download history error:", err);
            const status = err?.response?.status;
            // 404/405 = endpoint not wired yet → show empty gracefully
            if (status === 404 || status === 405 || status === 500) {
                setDownloads([]);
            } else {
                setError(true);
                toast.error("Failed to load download history.");
            }
        } finally {
            setLoading(false);
        }
    };

    // Filter by asset title or user name
    const filtered = downloads.filter((d) => {
        const q = search.toLowerCase();
        return (
            (d.assetTitle || "").toLowerCase().includes(q) ||
            (d.userName   || "").toLowerCase().includes(q)
        );
    });

    if (loading) {
        return (
            <div className="download-page">
                <div className="download-header">
                    <div>
                        <h1>Download History</h1>
                        <p>View all asset downloads</p>
                    </div>
                </div>
                <div className="download-loading">
                    <div className="loading-spinner" />
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="download-page">
                <div className="download-header">
                    <div>
                        <h1>Download History</h1>
                        <p>View all asset downloads</p>
                    </div>
                </div>
                <div className="no-downloads">
                    <div className="no-icon">⚠️</div>
                    <h3>Could not load download history</h3>
                    <p>Please check that the backend API is running.</p>
                    <button className="retry-btn" onClick={loadDownloads}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="download-page">
            {/* Header */}
            <div className="download-header">
                <div>
                    <h1>Download History</h1>
                    <p>View all asset downloads</p>
                </div>
                {downloads.length > 0 && (
                    <div className="download-count-badge">
                        {downloads.length} download{downloads.length !== 1 ? "s" : ""}
                    </div>
                )}
            </div>

            {/* Search bar — only show when there are records */}
            {downloads.length > 0 && (
                <div className="download-search-bar">
                    <span>🔍</span>
                    <input
                        type="text"
                        placeholder="Search by asset or user..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button
                            className="clear-btn"
                            onClick={() => setSearch("")}
                        >
                            ✕
                        </button>
                    )}
                </div>
            )}

            {/* List */}
            <div className="download-list">
                {filtered.length > 0 ? (
                    filtered.map((download) => (
                        <DownloadCard
                            key={download.downloadId}
                            download={download}
                        />
                    ))
                ) : (
                    <div className="no-downloads">
                        <div className="no-icon">📥</div>
                        <h3>No Download History</h3>
                        <p>
                            {search
                                ? "No downloads match your search."
                                : "No asset downloads have been recorded yet."}
                        </p>
                        {search && (
                            <button
                                className="retry-btn"
                                onClick={() => setSearch("")}
                            >
                                Clear Search
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DownloadHistory;
