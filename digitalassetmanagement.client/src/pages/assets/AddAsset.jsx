import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
    FaCloudUploadAlt,
    FaPlus,
    FaTimes,
    FaImage,
    FaRegFileAlt,
    FaFolderOpen,
    FaFolder,
    FaCalendarAlt,
    FaEye,
    FaLayerGroup,
    FaShieldAlt,
    FaLock,
    FaHdd,
    FaTrashAlt,
} from "react-icons/fa";

import { createAsset } from "../../api/assetApi";
import { getCategories } from "../../api/categoryApi";
import { getAllFolders } from "../../api/folderApi";
import { getAllUsers } from "../../api/userApi";

import "./AddAsset.css";

/* Helpers */
const formatBytes = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1073741824).toFixed(2)} GB`;
};

const AddAsset = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [file, setFile] = useState(null);
    const [dragActive, setDragActive] = useState(false);

    const [categories, setCategories] = useState([]);
    const [folders, setFolders] = useState([]);
    const [tags, setTags] = useState([]); // Empty by default or banner/design if desired
    const [newTagInput, setNewTagInput] = useState("");
    const [users, setUsers] = useState([]);
    const [selectedUserIds, setSelectedUserIds] = useState([]);

    const [formData, setFormData] = useState({
        title: "",
        type: "Image",
        categoryId: "",
        folderId: "",
        description: "", // default description
        dateUploaded: new Date().toISOString().substring(0, 10), // Default to today
        visibility: "Public",
        version: "1.0",
        license: "All Rights Reserved",
    });

    useEffect(() => {
        loadDropdowns();
    }, []);

    const loadDropdowns = async () => {
        try {
            const [catRes, foldRes, userRes] = await Promise.allSettled([
                getCategories(),
                getAllFolders(),
                getAllUsers()
            ]);
            if (catRes.status === "fulfilled") {
                const list = Array.isArray(catRes.value) ? catRes.value : (catRes.value?.data || []);
                setCategories(list);
                if (list.length > 0) {
                    setFormData(prev => ({ ...prev, categoryId: list[0].categoryId.toString() }));
                }
            }
            if (foldRes.status === "fulfilled") {
                const list = Array.isArray(foldRes.value) ? foldRes.value : (foldRes.value?.data || []);
                setFolders(list);
                if (list.length > 0) {
                    setFormData(prev => ({ ...prev, folderId: list[0].folderId.toString() }));
                }
            }
            if (userRes.status === "fulfilled") {
                const list = Array.isArray(userRes.value) ? userRes.value : (userRes.value?.data || []);
                setUsers(list);
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Change Form Input Value
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Drag-and-Drop file handlers
    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const droppedFile = e.dataTransfer.files[0];
            setFile(droppedFile);
            // Pre-fill Name input with the filename
            setFormData((prev) => ({
                ...prev,
                title: droppedFile.name,
                type: droppedFile.type.startsWith("image/") ? "Image" : "Document"
            }));
        }
    };

    const handleBrowseClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            setFile(selectedFile);
            setFormData((prev) => ({
                ...prev,
                title: selectedFile.name,
                type: selectedFile.type.startsWith("image/") ? "Image" : "Document"
            }));
        }
    };

    const handleRemoveFile = () => {
        setFile(null);
        setFormData((prev) => ({
            ...prev,
            title: "",
        }));
    };

    // Tag list editors
    const handleAddTag = () => {
        if (newTagInput.trim() && !tags.includes(newTagInput.trim().toLowerCase())) {
            setTags(prev => [...prev, newTagInput.trim().toLowerCase()]);
            setNewTagInput("");
        }
    };

    const handleTagKeyPress = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddTag();
        }
    };

    const handleRemoveTag = (tagToRemove) => {
        setTags(prev => prev.filter(t => t !== tagToRemove));
    };

    // Form submit upload Asset
    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        if (!file) {
            toast.error("Please drag & drop or browse a file to upload");
            return;
        }

        if (!formData.title.trim()) {
            toast.error("Please enter a name for the asset");
            return;
        }

        try {
            const data = new FormData();
            data.append("title", formData.title.trim());
            data.append("description", formData.description || "");
            if (formData.categoryId) {
                data.append("categoryId", formData.categoryId);
            }
            if (formData.folderId) {
                data.append("folderId", formData.folderId);
            }
            data.append("visibility", formData.visibility);
            if (formData.visibility === "Restricted" && selectedUserIds.length > 0) {
                data.append("restrictedUserIds", selectedUserIds.join(","));
            }
            if (tags.length > 0) {
                data.append("tags", tags.join(","));
            }
            data.append("file", file);

            await createAsset(data);
            window.dispatchEvent(new Event("storage-update"));
            toast.success("Asset uploaded successfully");
            navigate("/assets");
        } catch (error) {
            console.error("Upload error details:", error);
            toast.error("Failed to upload asset");
        }
    };

    return (
        <div className="add-asset-page">
            {/* ── HEADER NAVIGATION & BUTTONS ── */}
            <div className="add-asset-header">
                <div className="add-asset-header-left">
                    <h1>Upload Asset</h1>
                    <p>Upload your files and add details to organize your digital assets.</p>
                </div>
                <div className="add-actions-group">
                    <button className="cancel-form-btn" onClick={() => navigate("/assets")}>
                        Cancel
                    </button>
                    <button className="submit-upload-btn" onClick={handleSubmit}>
                        <FaCloudUploadAlt style={{ fontSize: "1.1rem" }} /> Upload Asset
                    </button>
                </div>
            </div>

            {/* Hidden Input field for Browse files trigger */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: "none" }}
            />

            <div className="upload-grid-layout">
                {/* ── LEFT COLUMN: DRAGZONE & PREVIEWS ── */}
                <div className="upload-left-column">
                    <div
                        className={`dropzone-container ${dragActive ? "drag-active" : ""}`}
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        onClick={handleBrowseClick}
                    >
                        <div className="dropzone-icon-circle">
                            <FaCloudUploadAlt />
                        </div>
                        <h3 className="dropzone-title">Drag & drop your file here</h3>
                        <span className="dropzone-or-text">or</span>
                        <button type="button" className="dropzone-browse-btn" onClick={(e) => { e.stopPropagation(); handleBrowseClick(); }}>
                            Browse Files
                        </button>
                        <span className="dropzone-meta-info">Maximum file size: 100 MB</span>
                        <span className="dropzone-supported-text">
                            Supported formats: jpg, jpeg, png, gif, pdf, doc, docx, ppt, pptx, xls, xlsx, mp4, mp3, zip, rar
                        </span>
                    </div>

                    {file && (
                        <div className="file-preview-widget-card">
                            <div className="preview-left-details">
                                <div className="preview-thumbnail-box">
                                    <FaImage />
                                </div>
                                <div className="preview-meta-details">
                                    <span className="preview-filename">{file.name}</span>
                                    <span className="preview-filesize">
                                        {formatBytes(file.size)} • {file.type || "Unknown Format"}
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                className="preview-delete-trigger"
                                onClick={handleRemoveFile}
                                title="Remove File"
                            >
                                <FaTrashAlt />
                            </button>
                        </div>
                    )}
                </div>

                {/* ── RIGHT COLUMN: DETAILS FORM FIELDS ── */}
                <div className="upload-right-column">
                    <h3 className="form-fields-title">Asset Details</h3>

                    {/* Name & Type */}
                    <div className="form-field-row">
                        <div className="form-field-group">
                            <label className="form-field-label">
                                Name <span className="required-star">*</span>
                            </label>
                            <div className="form-field-input-wrapper">
                                <FaImage className="form-input-icon" />
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Enter asset name"
                                    className="form-field-input"
                                />
                            </div>
                        </div>

                        <div className="form-field-group">
                            <label className="form-field-label">
                                Type <span className="required-star">*</span>
                            </label>
                            <div className="form-field-input-wrapper">
                                <FaRegFileAlt className="form-input-icon" />
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    className="form-field-select"
                                >
                                    <option value="Image">Image</option>
                                    <option value="Document">Document</option>
                                    <option value="Video">Video</option>
                                    <option value="Audio">Audio</option>
                                    <option value="Archive">Archive</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Category & Folder */}
                    <div className="form-field-row">
                        <div className="form-field-group">
                            <label className="form-field-label">Category</label>
                            <div className="form-field-input-wrapper">
                                <FaFolderOpen className="form-input-icon" />
                                <select
                                    name="categoryId"
                                    value={formData.categoryId}
                                    onChange={handleChange}
                                    className="form-field-select"
                                >
                                    <option value="">No Category</option>
                                    {categories.map((c) => (
                                        <option key={c.categoryId} value={c.categoryId}>
                                            {c.categoryName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-field-group">
                            <label className="form-field-label">Folder</label>
                            <div className="form-field-input-wrapper">
                                <FaFolder className="form-input-icon" />
                                <select
                                    name="folderId"
                                    value={formData.folderId}
                                    onChange={handleChange}
                                    className="form-field-select"
                                    style={{ paddingRight: "40px" }}
                                >
                                    <option value="">No Folder</option>
                                    {folders.map((f) => (
                                        <option key={f.folderId} value={f.folderId}>
                                            {f.folderName}
                                        </option>
                                    ))}
                                </select>
                                {formData.folderId && (
                                    <button
                                        type="button"
                                        className="select-clear-btn"
                                        onClick={() => setFormData(prev => ({ ...prev, folderId: "" }))}
                                        title="Clear Folder"
                                    >
                                        <FaTimes />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Tags List */}
                    <div className="form-field-group">
                        <label className="form-field-label">Tags</label>
                        <div className="tags-editor-wrapper">
                            <FaShieldAlt style={{ color: "#16a34a", marginRight: "4px" }} />
                            {tags.map((tag, idx) => (
                                <span key={idx} className="tag-pill-badge">
                                    {tag}
                                    <button type="button" onClick={() => handleRemoveTag(tag)}>
                                        <FaTimes />
                                    </button>
                                </span>
                            ))}
                            <input
                                type="text"
                                value={newTagInput}
                                onChange={(e) => setNewTagInput(e.target.value)}
                                onKeyPress={handleTagKeyPress}
                                placeholder="Add tag..."
                            />
                            <button type="button" className="add-tag-action-btn" onClick={handleAddTag}>
                                + Add more
                            </button>
                        </div>
                    </div>

                    {/* Description Textarea */}
                    <div className="form-field-group">
                        <label className="form-field-label">Description</label>
                        <div className="form-field-input-wrapper">
                            <FaRegFileAlt className="form-input-icon" style={{ top: "14px" }} />
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Add brief description..."
                                className="form-field-textarea"
                            />
                        </div>
                    </div>

                    {/* Date Uploaded & Visibility */}
                    <div className="form-field-row">
                        <div className="form-field-group">
                            <label className="form-field-label">Date Uploaded</label>
                            <div className="form-field-input-wrapper">
                                <FaCalendarAlt className="form-input-icon" />
                                <input
                                    type="date"
                                    name="dateUploaded"
                                    value={formData.dateUploaded}
                                    onChange={handleChange}
                                    className="form-field-input"
                                />
                            </div>
                        </div>

                        <div className="form-field-group">
                            <label className="form-field-label">Visibility</label>
                            <div className="form-field-input-wrapper">
                                <FaEye className="form-input-icon" />
                                <select
                                    name="visibility"
                                    value={formData.visibility}
                                    onChange={handleChange}
                                    className="form-field-select"
                                >
                                    <option value="Public">Public</option>
                                    <option value="Private">Private</option>
                                    <option value="Restricted">Restricted</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {formData.visibility === "Restricted" && (
                        <div className="form-field-group" style={{ marginBottom: "20px" }}>
                            <label className="form-field-label">Allowed Users</label>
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

                    {/* Version & License */}
                    <div className="form-field-row">
                        <div className="form-field-group">
                            <label className="form-field-label">Version</label>
                            <div className="form-field-input-wrapper">
                                <FaLayerGroup className="form-input-icon" />
                                <input
                                    type="text"
                                    name="version"
                                    value={formData.version}
                                    onChange={handleChange}
                                    placeholder="1.0"
                                    className="form-field-input"
                                />
                            </div>
                        </div>

                        <div className="form-field-group">
                            <label className="form-field-label">License</label>
                            <div className="form-field-input-wrapper">
                                <FaShieldAlt className="form-input-icon" />
                                <select
                                    name="license"
                                    value={formData.license}
                                    onChange={handleChange}
                                    className="form-field-select"
                                >
                                    <option value="All Rights Reserved">All Rights Reserved</option>
                                    <option value="Creative Commons (CC BY)">Creative Commons (CC BY)</option>
                                    <option value="Public Domain">Public Domain</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Security Cards */}
                    <div className="info-summary-cards-row">
                        <div className="info-summary-card">
                            <FaLock className="info-summary-icon" />
                            <div className="info-summary-text-block">
                                <span className="info-summary-title">Security & Privacy</span>
                                <span className="info-summary-desc">
                                    Your file will be scanned for viruses and stored securely.
                                </span>
                            </div>
                        </div>

                        <div className="info-summary-card">
                            <FaHdd className="info-summary-icon orange" />
                            <div className="info-summary-text-block">
                                <span className="info-summary-title">Storage Location</span>
                                <span className="info-summary-desc">
                                    Assets are stored in the primary storage.
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddAsset;