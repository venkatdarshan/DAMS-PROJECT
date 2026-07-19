import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getMySharedAssets, shareAsset } from "../../api/shareApi";
import { getAssets } from "../../api/assetApi";
import { formatDate } from "../../utils/dateUtils";
import "./SharedAssets.css";

// Backend AssetShareDto fields (JSON camelCase):
//   shareId, assetId, assetTitle, sharedByUserId, sharedBy,
//   sharedWithUserId, sharedWith, sharedAt
// CreateAssetShareDto sends: { assetId, sharedWithUserId }
//   (no permission field — it's not in the backend DTO)

const SharedAssets = () => {
    const navigate = useNavigate();
    const [shared, setShared] = useState([]);
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        assetId: "",
        sharedWithUserId: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        loadShared();
        loadAssets();
    }, []);

    const loadShared = async () => {
        try {
            const response = await getMySharedAssets();
            const list = response.data || response;
            setShared(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load shared assets.");
        } finally {
            setLoading(false);
        }
    };

    const loadAssets = async () => {
        try {
            const response = await getAssets();
            const list = response.data || response;
            setAssets(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error(err);
        }
    };

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleShare = async (e) => {
        e.preventDefault();
        if (!formData.assetId || !formData.sharedWithUserId) {
            toast.error("Please fill in all required fields.");
            return;
        }
        setSubmitting(true);
        try {
            // CreateAssetShareDto: { assetId, sharedWithUserId }
            await shareAsset({
                assetId: Number(formData.assetId),
                sharedWithUserId: Number(formData.sharedWithUserId),
            });
            toast.success("Asset shared successfully.");
            setShowModal(false);
            setFormData({ assetId: "", sharedWithUserId: "" });
            loadShared();
        } catch (err) {
            console.error(err);
            toast.error("Failed to share asset.");
        } finally {
            setSubmitting(false);
        }
    };

    // ✅ assetTitle — correct AssetShareDto field
    const filtered = shared.filter((s) =>
        (s.assetTitle || "").toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="shared-page">
            <div className="shared-header">
                <div>
                    <h1>Shared Assets</h1>
                    <p>Assets you have shared with other users</p>
                </div>
                <button className="add-btn" onClick={() => setShowModal(true)}>
                    📤 Share Asset
                </button>
            </div>

            <div className="shared-toolbar">
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search shared assets..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <span className="count-badge">{shared.length} shared</span>
            </div>

            {loading ? (
                <div className="loading-state">Loading...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">📤</span>
                    <h3>
                        {search ? "No results found" : "No shared assets"}
                    </h3>
                    {!search && (
                        <p>Share an asset with a colleague to get started.</p>
                    )}
                    {!search && (
                        <button
                            className="add-btn"
                            onClick={() => setShowModal(true)}
                        >
                            📤 Share Asset
                        </button>
                    )}
                </div>
            ) : (
                <div className="shared-table-wrap">
                    <table className="shared-table">
                        <thead>
                            <tr>
                                <th>Asset</th>
                                <th>Shared With</th>
                                <th>Shared By</th>
                                <th>Shared On</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((item) => (
                                <tr key={item.shareId}>
                                    <td>
                                        {/* ✅ assetTitle — correct field */}
                                        <span className="asset-name">
                                            {item.assetTitle || "—"}
                                        </span>
                                    </td>
                                    <td>
                                        {/* ✅ sharedWith — correct field */}
                                        {item.sharedWith || `User #${item.sharedWithUserId}`}
                                    </td>
                                    <td>
                                        {/* ✅ sharedBy — correct field */}
                                        {item.sharedBy || `User #${item.sharedByUserId}`}
                                    </td>
                                    <td>
                                        {/* ✅ sharedAt — UTC-parsed to local time */}
                                        {formatDate(item.sharedAt)}
                                    </td>
                                    <td>
                                        <button
                                            className="view-link"
                                            onClick={() =>
                                                navigate(
                                                    `/assets/details/${item.assetId}`
                                                )
                                            }
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Share Modal */}
            {showModal && (
                <div
                    className="modal-overlay"
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className="modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>Share Asset</h2>
                            <button
                                className="modal-close"
                                onClick={() => setShowModal(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleShare}>
                            <div className="form-group">
                                <label>Asset *</label>
                                <select
                                    name="assetId"
                                    value={formData.assetId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">-- Select Asset --</option>
                                    {assets.map((a) => (
                                        <option
                                            key={a.assetId}
                                            value={a.assetId}
                                        >
                                            {a.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Share With (User ID) *</label>
                                <input
                                    type="number"
                                    name="sharedWithUserId"
                                    value={formData.sharedWithUserId}
                                    onChange={handleChange}
                                    placeholder="Enter the recipient's user ID"
                                    required
                                    min="1"
                                />
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="save-btn"
                                    disabled={submitting}
                                >
                                    {submitting ? "Sharing..." : "Share"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SharedAssets;
