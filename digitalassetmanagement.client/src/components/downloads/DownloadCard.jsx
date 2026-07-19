import React from "react";
import { formatDateTime } from "../../utils/dateUtils";
import "./DownloadCard.css";

// AssetDownloadDto fields: downloadId, assetId, assetTitle,
//   userId, userName, downloadedAt, ipAddress

const DownloadCard = ({ download }) => {
    return (
        <div className="download-card">
            <div className="download-card-header">
                <h3 className="download-title">{download.assetTitle}</h3>
                <span className="download-id">#{download.downloadId}</span>
            </div>

            <div className="download-body">
                <div className="download-item">
                    <label>User</label>
                    <span>{download.userName || "—"}</span>
                </div>

                <div className="download-item">
                    <label>Downloaded At</label>
                    {/* ✅ formatDateTime appends 'Z' → correct local time (IST etc.) */}
                    <span>{formatDateTime(download.downloadedAt)}</span>
                </div>

                <div className="download-item">
                    <label>IP Address</label>
                    <span>{download.ipAddress || "—"}</span>
                </div>
            </div>
        </div>
    );
};

export default DownloadCard;
