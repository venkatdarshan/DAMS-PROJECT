import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FaPlus, FaSearch, FaTimes, FaFolder, FaEdit, FaTrashAlt, FaArrowRight } from "react-icons/fa";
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
    const navigate = useNavigate();
    const { user } = useAuth();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({ categoryName: "", description: "" });
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            setLoading(true);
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

    const handleDelete = async (id, name) => {
        const result = await Swal.fire({
            title: "Delete Category?",
            text: `"${name}" category will be deleted. Assets in this category will remain intact.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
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
        (cat.categoryName || "").toLowerCase().includes(search.toLowerCase()) ||
        (cat.description || "").toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="categories-page">
            <div className="categories-header">
                <div>
                    <h1>Categories</h1>
                    <p>Organize and manage asset categories across your organization.</p>
                </div>
                <button className="add-category-btn" onClick={openCreate}>
                    <FaPlus /> New Category
                </button>
            </div>

            <div className="categories-toolbar">
                <div className="search-box-wrap">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search categories by name or description..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button className="clear-search-btn" onClick={() => setSearch("")}>
                            <FaTimes />
                        </button>
                    )}
                </div>
                <span className="category-count-badge">
                    {filtered.length} categor{filtered.length !== 1 ? "ies" : "y"}
                </span>
            </div>

            {loading ? (
                <div className="loading-state">
                    <p>Loading categories...</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon-wrap">
                        <FaFolder />
                    </div>
                    <h3>{search ? "No categories match your search" : "No categories created yet"}</h3>
                    <p>
                        {search
                            ? "Try searching with different keywords."
                            : "Create your first category to group related assets together."}
                    </p>
                    {!search && (
                        <button className="add-category-btn" onClick={openCreate}>
                            <FaPlus /> Create Category
                        </button>
                    )}
                </div>
            ) : (
                <div className="categories-table-wrap">
                    <table className="categories-table">
                        <thead>
                            <tr>
                                <th>Category Name</th>
                                <th>Description</th>
                                <th>Asset Count</th>
                                <th>Created Date</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((cat) => {
                                const count = cat.assetCount ?? 0;
                                return (
                                    <tr key={cat.categoryId}>
                                        <td className="category-name-cell">
                                            <div className="category-icon-circle">
                                                <FaFolder />
                                            </div>
                                            <span className="category-title">{cat.categoryName}</span>
                                        </td>
                                        <td className="category-desc-cell">
                                            {cat.description || <span className="no-desc">—</span>}
                                        </td>
                                        <td>
                                            <span className={`count-pill ${count > 0 ? "has-assets" : ""}`}>
                                                {count} asset{count !== 1 ? "s" : ""}
                                            </span>
                                        </td>
                                        <td className="date-cell">
                                            {formatDate(cat.createdAt || "2025-05-15T00:00:00Z")}
                                        </td>
                                        <td style={{ textAlign: "right" }}>
                                            <div className="actions-group">
                                                <button
                                                    className="action-link view"
                                                    title="View assets in category"
                                                    onClick={() => navigate(`/assets?categoryId=${cat.categoryId}`)}
                                                >
                                                    View <FaArrowRight style={{ fontSize: "0.75rem" }} />
                                                </button>
                                                {user?.role === "Admin" && (
                                                    <>
                                                        <button
                                                            className="action-icon-btn edit"
                                                            title="Edit category"
                                                            onClick={() => openEdit(cat)}
                                                        >
                                                            <FaEdit />
                                                        </button>
                                                        <button
                                                            className="action-icon-btn delete"
                                                            title="Delete category"
                                                            onClick={() => handleDelete(cat.categoryId, cat.categoryName)}
                                                        >
                                                            <FaTrashAlt />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create / Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editItem ? "Edit Category" : "New Category"}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FaTimes />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Category Name *</label>
                                <input
                                    type="text"
                                    name="categoryName"
                                    value={formData.categoryName}
                                    onChange={handleChange}
                                    placeholder="e.g. Marketing, Reports, Technical"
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
                                    placeholder="Brief description of files in this category..."
                                    rows={3}
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="save-btn" disabled={submitting}>
                                    {submitting ? "Saving..." : editItem ? "Update Category" : "Create Category"}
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
