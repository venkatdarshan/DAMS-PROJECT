import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FaPlus, FaEllipsisH } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
} from "../../api/categoryApi";
import { formatDate } from "../../utils/dateUtils";
import "./Categories.css";

const Categories = () => {
    const { user } = useAuth();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({ categoryName: "", description: "" });
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState("");
    const [openDropdownId, setOpenDropdownId] = useState(null);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const response = await getCategories();
            const list = response.data || response;
            setCategories(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load categories.");
        } finally {
            setLoading(false);
        }
    };

    const openCreate = () => {
        setEditItem(null);
        setFormData({ categoryName: "", description: "" });
        setShowModal(true);
    };

    const openEdit = (cat) => {
        setEditItem(cat);
        setFormData({
            categoryName: cat.categoryName || "",
            description: cat.description || "",
        });
        setShowModal(true);
        setOpenDropdownId(null);
    };

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.categoryName.trim()) {
            toast.error("Category name is required.");
            return;
        }
        setSubmitting(true);
        try {
            if (editItem) {
                await updateCategory(editItem.categoryId, {
                    categoryName: formData.categoryName,
                    description: formData.description,
                });
                toast.success("Category updated successfully.");
            } else {
                await createCategory({
                    categoryName: formData.categoryName,
                    description: formData.description,
                });
                toast.success("Category created successfully.");
            }
            setShowModal(false);
            loadCategories();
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
            title: "Delete Category?",
            text: "This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e74c3c",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, delete it",
        });
        if (!result.isConfirmed) return;
        try {
            await deleteCategory(id);
            toast.success("Category deleted.");
            loadCategories();
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete category.");
        }
    };

    const filtered = categories.filter((cat) =>
        (cat.categoryName || "").toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="categories-page">
            <div className="categories-header">
                <div>
                    <h1>Categories</h1>
                    <p>Manage asset categories.</p>
                </div>
                <button className="add-btn" onClick={openCreate}>
                    <FaPlus /> New Category
                </button>
            </div>

            <div className="categories-toolbar">
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search categories..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <span className="folder-count">
                    {filtered.length} categor{filtered.length !== 1 ? "ies" : "y"}
                </span>
            </div>

            {loading ? (
                <div className="loading-state">Loading...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">📂</span>
                    <h3>{search ? "No categories match your search" : "No categories yet"}</h3>
                    {!search && <p>Create your first category to start organizing assets.</p>}
                </div>
            ) : (
                <div className="categories-table-wrap" style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden" }}>
                    <table className="categories-table" style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#f8fafc", borderBottom: "1.5px solid #e2e8f0", textAlign: "left" }}>
                                <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569" }}>Name</th>
                                <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569" }}>Description</th>
                                <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569" }}>Asset Count</th>
                                <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569" }}>Created At</th>
                                {user?.role === "Admin" && <th style={{ padding: "14px 18px", fontSize: "0.85rem", fontWeight: "700", color: "#475569", textAlign: "right" }}>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((cat) => (
                                <tr key={cat.categoryId} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                    <td style={{ padding: "14px 18px", fontWeight: "600", color: "#1e293b" }}>
                                        <span style={{ fontSize: "1.2rem", marginRight: "8px" }}>📁</span>
                                        {cat.categoryName}
                                    </td>
                                    <td style={{ padding: "14px 18px", color: "#64748b", fontSize: "0.88rem" }}>{cat.description || "—"}</td>
                                    <td style={{ padding: "14px 18px", fontWeight: "600", color: "#1e293b" }}>{cat.assetCount ?? 0}</td>
                                    <td style={{ padding: "14px 18px", color: "#64748b", fontSize: "0.88rem" }}>{formatDate(cat.createdAt || "2025-05-15T00:00:00Z")}</td>
                                    {user?.role === "Admin" && (
                                        <td style={{ padding: "14px 18px", textAlign: "right", position: "relative" }}>
                                            <button
                                                className="icon-btn"
                                                onClick={() => setOpenDropdownId(openDropdownId === cat.categoryId ? null : cat.categoryId)}
                                                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1rem" }}
                                            >
                                                <FaEllipsisH />
                                            </button>
                                            {openDropdownId === cat.categoryId && (
                                                <div className="category-actions-dropdown" style={{ position: "absolute", right: "18px", top: "42px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", boxShadow: "0 4px 12px rgba(0,0,0,0.15)", zIndex: 100, display: "flex", flexDirection: "column", padding: "4px 0" }}>
                                                    <button style={{ padding: "8px 16px", background: "none", border: "none", fontSize: "0.85rem", textAlign: "left", cursor: "pointer", color: "#334155" }} onClick={() => openEdit(cat)}>Edit</button>
                                                    <button style={{ padding: "8px 16px", background: "none", border: "none", fontSize: "0.85rem", textAlign: "left", cursor: "pointer", color: "#dc2626" }} onClick={() => handleDelete(cat.categoryId)}>Delete</button>
                                                </div>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editItem ? "Edit Category" : "Add Category"}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Name *</label>
                                <input
                                    type="text"
                                    name="categoryName"
                                    value={formData.categoryName}
                                    onChange={handleChange}
                                    placeholder="e.g. Marketing"
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Optional description..."
                                    rows={3}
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

export default Categories;
