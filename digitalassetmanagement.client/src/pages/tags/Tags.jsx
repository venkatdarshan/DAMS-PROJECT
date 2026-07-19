import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FaPlus, FaEllipsisH, FaTag } from "react-icons/fa";
import { getAllTags, createTag, updateTag, deleteTag } from "../../api/tagApi";
import { searchAssets } from "../../api/assetApi";
import { useAuth } from "../../context/AuthContext";
import "./Tags.css";

const Tags = () => {
    const { user } = useAuth();
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [tagName, setTagName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState("");

    // Dynamic asset counts calculation
    const [allAssets, setAllAssets] = useState([]);

    const [openDropdownId, setOpenDropdownId] = useState(null);

    useEffect(() => {
        loadTags();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (openDropdownId !== null && !event.target.closest(".tag-card-item")) {
                setOpenDropdownId(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [openDropdownId]);

    const loadTags = async () => {
        try {
            const response = await getAllTags();
            const list = response.data || response;
            setTags(Array.isArray(list) ? list : []);

            const assetsRes = await searchAssets({});
            const assetsList = assetsRes.success ? (assetsRes.data || []) : [];
            setAllAssets(assetsList);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load tags.");
        } finally {
            setLoading(false);
        }
    };

    const openCreate = () => {
        setEditItem(null);
        setTagName("");
        setShowModal(true);
    };

    const openEdit = (tag) => {
        setEditItem(tag);
        setTagName(tag.tagName || "");
        setShowModal(true);
        setOpenDropdownId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!tagName.trim()) { toast.error("Tag name is required."); return; }
        setSubmitting(true);
        try {
            if (editItem) {
                await updateTag(editItem.tagId, { tagName });
                toast.success("Tag updated.");
            } else {
                await createTag({ tagName });
                toast.success("Tag created.");
            }
            setShowModal(false);
            loadTags();
        } catch (err) {
            console.error(err);
            toast.error("Operation failed.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        setOpenDropdownId(null);
        const result = await Swal.fire({
            title: "Delete Tag?",
            text: "This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e74c3c",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, delete it",
        });
        if (!result.isConfirmed) return;
        try {
            await deleteTag(id);
            toast.success("Tag deleted.");
            loadTags();
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete tag.");
        }
    };

    const filtered = tags.filter((t) =>
        (t.tagName || "").toLowerCase().includes(search.toLowerCase())
    );

    const cardBorders = [
        "rgba(59, 130, 246, 0.15)", // blue
        "rgba(16, 185, 129, 0.15)", // green
        "rgba(245, 158, 11, 0.15)", // orange
        "rgba(239, 68, 68, 0.15)",   // red
        "rgba(139, 92, 246, 0.15)"  // purple
    ];

    const tagIconColors = [
        "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"
    ];

    return (
        <div className="tags-page">
            <div className="tags-header">
                <div>
                    <h1>Tags</h1>
                    <p>Manage and organize your tags.</p>
                </div>
                <button className="add-btn" onClick={openCreate}>
                    <FaPlus /> New Tag
                </button>
            </div>

            <div className="tags-search-bar" style={{ marginBottom: "24px" }}>
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search tags..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="loading-state">Loading tags...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">🏷️</span>
                    <h3>{search ? "No tags match your search" : "No tags yet"}</h3>
                </div>
            ) : (
                <div className="tags-grid-layout" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px" }}>
                    {filtered.map((tag, idx) => {
                        const count = allAssets.filter(a => a.tags && a.tags.includes(tag.tagName)).length;
                        const border = cardBorders[idx % cardBorders.length];
                        const iconColor = tagIconColors[idx % tagIconColors.length];
                        return (
                            <div
                                className="tag-card-item"
                                key={tag.tagId}
                                style={{
                                    background: "#ffffff",
                                    border: `1.5px solid ${border}`,
                                    borderRadius: "12px",
                                    padding: "16px",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                                    position: "relative"
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                    <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: border, display: "flex", alignItems: "center", justifyCenter: "center", color: iconColor }}>
                                        <FaTag style={{ margin: "auto" }} />
                                    </div>
                                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                        <span style={{ fontWeight: "700", color: "#1e293b", fontSize: "0.9rem" }}>{tag.tagName}</span>
                                        <span style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: "600" }}>{count} Assets</span>
                                    </div>
                                </div>

                                {user?.role === "Admin" && (
                                    <>
                                        <button
                                            className="tag-card-dots"
                                            onClick={() => setOpenDropdownId(openDropdownId === tag.tagId ? null : tag.tagId)}
                                            style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", fontSize: "0.95rem" }}
                                        >
                                            <FaEllipsisH />
                                        </button>

                                        {openDropdownId === tag.tagId && (
                                            <div className="tag-actions-dropdown" style={{ position: "absolute", right: "16px", top: "42px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", boxShadow: "0 4px 12px rgba(0,0,0,0.12)", zIndex: 100, display: "flex", flexDirection: "column", padding: "4px 0" }}>
                                                <button style={{ padding: "8px 16px", background: "none", border: "none", fontSize: "0.85rem", textAlign: "left", cursor: "pointer", color: "#334155" }} onClick={() => openEdit(tag)}>✏️ Edit Tag</button>
                                                <button style={{ padding: "8px 16px", background: "none", border: "none", fontSize: "0.85rem", textAlign: "left", cursor: "pointer", color: "#dc2626" }} onClick={() => handleDelete(tag.tagId)}>🗑️ Delete Tag</button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editItem ? "Edit Tag" : "Add Tag"}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Tag Name *</label>
                                <input
                                    type="text"
                                    value={tagName}
                                    onChange={(e) => setTagName(e.target.value)}
                                    placeholder="e.g. design, marketing, 2024"
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="save-btn" disabled={submitting}>
                                    {submitting ? "Saving..." : editItem ? "Update" : "Create"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Tags;
