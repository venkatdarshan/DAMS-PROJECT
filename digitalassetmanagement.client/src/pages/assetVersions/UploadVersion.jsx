import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { uploadAssetVersion } from "../../api/assetApi";
import "./UploadVersion.css";

const UploadVersion = () => {
    const navigate = useNavigate();
    const { assetId } = useParams();

    const [file, setFile] = useState(null);
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleFileChange = (e) => {
        setFile(e.target.files[0] || null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!file) {
            toast.error("Please select a file.");
            return;
        }

        setSubmitting(true);
        try {
            const response = await uploadAssetVersion(assetId, file);

            if (response.success) {
                toast.success(response.message || "Version created successfully.");
                navigate(`/assetversions/${assetId}`);
            } else {
                toast.error(response.message || "Failed to create version.");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to create asset version.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="upload-version-page">
            <div className="upload-card">
                <div className="upload-card-header">
                    <h2>Upload New Version</h2>
                    <p>Add a new version for this asset</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Select File *</label>
                        <div className="file-drop-area">
                            <input
                                type="file"
                                id="version-file"
                                onChange={handleFileChange}
                                className="file-input"
                            />
                            <label htmlFor="version-file" className="file-drop-label">
                                {file ? (
                                    <div className="file-selected">
                                        <span className="file-icon">📄</span>
                                        <span className="file-name">{file.name}</span>
                                        <span className="file-size">
                                            ({(file.size / 1024).toFixed(1)} KB)
                                        </span>
                                    </div>
                                ) : (
                                    <div className="file-placeholder">
                                        <span className="file-icon">📁</span>
                                        <span>Click to browse or drag a file here</span>
                                        <small>Any file type supported</small>
                                    </div>
                                )}
                            </label>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Version Notes</label>
                        <textarea
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Describe what changed in this version..."
                        />
                    </div>

                    <div className="button-group">
                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={() => navigate(-1)}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="upload-btn"
                            disabled={submitting}
                        >
                            {submitting ? "Uploading..." : "Upload Version"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UploadVersion;
