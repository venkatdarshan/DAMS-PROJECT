import React from "react";
import "./AssetForm.css";

const AssetForm = ({
    formData = { title: "", description: "", categoryId: "", folderId: "", visibility: "Public" },
    categories = [],
    folders = [],
    tags = [],
    setTags,
    users = [],
    selectedUserIds = [],
    setSelectedUserIds,
    handleChange,
    handleFileChange,
    handleSubmit,
    isEdit = false,
    submitting = false,
    onCancel,
}) => {
    return (
        <form onSubmit={handleSubmit}>
            <div className="asset-form-card">
                <div className="form-grid">

                    <div className="form-group">
                        <label>Asset Title *</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title || ""}
                            onChange={handleChange}
                            placeholder="Enter asset title"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Category *</label>
                        <select
                            name="categoryId"
                            value={formData.categoryId || ""}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Category</option>
                            {categories.map((category) => (
                                <option
                                    key={category.categoryId}
                                    value={category.categoryId}
                                >
                                    {category.categoryName || category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Folder</label>
                        <select
                            name="folderId"
                            value={formData.folderId || ""}
                            onChange={handleChange}
                        >
                            <option value="">No Folder</option>
                            {folders.map((folder) => (
                                <option
                                    key={folder.folderId}
                                    value={folder.folderId}
                                >
                                    {folder.folderName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Visibility</label>
                        <select
                            name="visibility"
                            value={formData.visibility || "Public"}
                            onChange={handleChange}
                        >
                            <option value="Public">Public</option>
                            <option value="Private">Private</option>
                            <option value="Restricted">Restricted</option>
                        </select>
                    </div>

                    {formData.visibility === "Restricted" && setSelectedUserIds && (
                        <div className="form-group full">
                            <label>Allowed Users</label>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", background: "#f8fafc", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", maxHeight: "150px", overflowY: "auto" }}>
                                {users.map(u => (
                                    <label key={u.userId} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", cursor: "pointer", background: "#ffffff", padding: "4px 8px", borderRadius: "4px", border: "1px solid #e2e8f0" }}>
                                        <input
                                            type="checkbox"
                                            checked={selectedUserIds.includes(u.userId)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedUserIds(prev => [...prev, u.userId]);
                                                } else {
                                                    setSelectedUserIds(prev => prev.filter(id => id !== u.userId));
                                                }
                                            }}
                                        />
                                        {u.fullName || u.username}
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="form-group full">
                        <label>Tags (Comma-separated)</label>
                        <input
                            type="text"
                            placeholder="e.g. design, campaign, doc"
                            value={Array.isArray(tags) ? tags.join(", ") : ""}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (setTags) {
                                    setTags(val.split(",").map(t => t.trim()));
                                }
                            }}
                        />
                    </div>

                    <div className="form-group full">
                        <label>Description</label>
                        <textarea
                            name="description"
                            rows="5"
                            value={formData.description || ""}
                            onChange={handleChange}
                            placeholder="Enter asset description"
                        />
                    </div>

                    {!isEdit && (
                        <div className="form-group full">
                            <label>Upload File *</label>
                            <input type="file" onChange={handleFileChange} />
                        </div>
                    )}

                </div>

                <div className="form-actions">
                    <button
                        type="button"
                        className="cancel-btn"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="save-btn"
                        disabled={submitting}
                    >
                        {submitting
                            ? "Saving..."
                            : isEdit
                            ? "Update Asset"
                            : "Create Asset"}
                    </button>
                </div>
            </div>
        </form>
    );
};

export default AssetForm;
