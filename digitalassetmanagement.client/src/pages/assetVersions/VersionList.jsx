import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

import VersionCard from "../../components/assetVersions/VersionCard";

import {
    getVersions,
    restoreVersion,
    deleteVersion
} from "../../api/versionApi";

import "./VersionList.css";

const VersionList = () => {
    const navigate = useNavigate();
    const { assetId } = useParams();
    const [versions, setVersions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadVersions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadVersions = async () => {
        try {
            const response = await getVersions(assetId);
            if (response.success) {
                setVersions(response.data);
            } else {
                toast.error(response.message);
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to load versions.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="version-loading">
                Loading...
            </div>
        );
    }

    return (
        <div className="version-page">
            <div className="version-header">
                <div>
                    <h1>Asset Versions</h1>
                    <p>Manage all uploaded versions</p>
                </div>
                <button
                    className="upload-version-btn"
                    onClick={() => navigate(`/assetversions/upload/${assetId}`)}
                >
                    + Upload New Version
                </button>
            </div>

            <div className="version-list">
                {versions.length > 0 ? (
                    versions.map((version) => (
                        <VersionCard
                            key={version.versionId}
                            version={version}
                            onRestore={async () => {
                                const confirm = await Swal.fire({
                                    title: "Restore Version?",
                                    text: `Restore this to the active asset file state?`,
                                    icon: "question",
                                    showCancelButton: true,
                                    confirmButtonText: "Yes, restore",
                                    confirmButtonColor: "#16a34a",
                                    cancelButtonColor: "#6c757d"
                                });
                                if (!confirm.isConfirmed) return;
                                try {
                                    await restoreVersion(version.versionId);
                                    toast.success("Version restored successfully!");
                                    loadVersions();
                                } catch (err) {
                                    toast.error("Failed to restore version.");
                                }
                            }}
                            onDelete={async () => {
                                const confirm = await Swal.fire({
                                    title: "Delete Version?",
                                    text: `Permanently delete this version record?`,
                                    icon: "warning",
                                    showCancelButton: true,
                                    confirmButtonText: "Yes, delete",
                                    confirmButtonColor: "#dc2626",
                                    cancelButtonColor: "#6c757d"
                                });
                                if (!confirm.isConfirmed) return;
                                try {
                                    await deleteVersion(version.versionId);
                                    toast.success("Version deleted successfully!");
                                    loadVersions();
                                } catch (err) {
                                    toast.error("Failed to delete version.");
                                }
                            }}
                        />
                    ))
                ) : (
                    <div className="no-version">
                        <h3>No Versions Available</h3>
                        <p>This asset doesn't have any version history yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VersionList;