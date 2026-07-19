import React from "react";
import { formatDateTime } from "../../utils/dateUtils";
import "./VersionCard.css";

const VersionCard = ({
    version,
    onRestore,
    onDelete
}) => {

    return (

        <div className="version-card">

            <div className="version-header">

                <div>

                    <h3>

                        Version {version.versionNumber}

                    </h3>

                    <span>
                        {formatDateTime(version.createdAt)}
                    </span>

                </div>

                <span className="current-badge">

                    V{version.versionNumber}

                </span>

            </div>

            <div className="version-body">

                <div className="version-item">

                    <label>File Name</label>

                    <span>{version.fileName}</span>

                </div>

                <div className="version-item">

                    <label>File Path</label>

                    <span>{version.filePath}</span>

                </div>

            </div>

            <div className="version-actions">

                <button
                    className="restore-btn"
                    onClick={() => onRestore(version.versionId)}
                >
                    Restore
                </button>

                <button
                    className="delete-btn"
                    onClick={() => onDelete(version.versionId)}
                >
                    Delete
                </button>

            </div>

        </div>

    );

};

export default VersionCard;