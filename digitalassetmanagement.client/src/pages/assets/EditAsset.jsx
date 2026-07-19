import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import AssetForm from "../../components/assets/AssetForm";
import { getAssetById, updateAsset } from "../../api/assetApi";
import { getCategories } from "../../api/categoryApi";
import { getAllFolders } from "../../api/folderApi";
import { getAllUsers } from "../../api/userApi";

import "./AssetForm.css";

const EditAsset = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [folders, setFolders] = useState([]);
    const [users, setUsers] = useState([]);
    const [tags, setTags] = useState([]);
    const [selectedUserIds, setSelectedUserIds] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        categoryId: "",
        folderId: "",
        visibility: "Public"
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [assetResponse, catResponse, foldResponse, userResponse] = await Promise.all([
                getAssetById(id),
                getCategories(),
                getAllFolders(),
                getAllUsers()
            ]);

            // Asset
            const asset = assetResponse.data || assetResponse;
            setFormData({
                title: asset.title || "",
                description: asset.description || "",
                categoryId: asset.categoryId || "",
                folderId: asset.folderId || "",
                visibility: asset.visibility || "Public"
            });
            setTags(asset.tags || []);
            setSelectedUserIds(asset.restrictedUserIds || []);

            // Categories
            const catList = catResponse.data || catResponse;
            setCategories(Array.isArray(catList) ? catList : []);

            // Folders
            const foldList = foldResponse.data || foldResponse;
            setFolders(Array.isArray(foldList) ? foldList : []);

            // Users
            const userList = userResponse.data || userResponse;
            setUsers(Array.isArray(userList) ? userList : []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load asset data.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                title: formData.title,
                description: formData.description,
                categoryId: formData.categoryId ? Number(formData.categoryId) : null,
                folderId: formData.folderId ? Number(formData.folderId) : null,
                visibility: formData.visibility,
                restrictedUserIds: formData.visibility === "Restricted" ? selectedUserIds : [],
                tags: tags.filter(t => t.trim() !== "")
            };

            await updateAsset(id, payload);
            toast.success("Asset updated successfully.");
            navigate("/assets");
        } catch (error) {
            console.error(error);
            toast.error("Failed to update asset.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ padding: "60px" }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="add-asset-page">
            <div className="add-header">
                <h1>Edit Asset</h1>
                <button onClick={() => navigate("/assets")}>← Back</button>
            </div>

            <div className="add-layout">
                <div className="form-area" style={{ flex: 1 }}>
                    <AssetForm
                        formData={formData}
                        categories={categories}
                        folders={folders}
                        tags={tags}
                        setTags={setTags}
                        users={users}
                        selectedUserIds={selectedUserIds}
                        setSelectedUserIds={setSelectedUserIds}
                        handleChange={handleChange}
                        handleSubmit={handleSubmit}
                        isEdit={true}
                        submitting={submitting}
                        onCancel={() => navigate("/assets")}
                    />
                </div>
            </div>
        </div>
    );
};

export default EditAsset;
