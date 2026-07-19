import api from "./api";

// ==============================
// Get Versions
// ==============================
export const getVersions = async (assetId) => {

    const response = await api.get(
        `/AssetVersions/${assetId}`
    );

    return response.data;

};

// ==============================
// Create Version
// ==============================
export const createVersion = async (data) => {

    const response = await api.post(
        "/AssetVersions",
        data
    );

    return response.data;

};

export const restoreVersion = async (versionId) => {
    const response = await api.post(`/AssetVersions/${versionId}/restore`);
    return response.data;
};

export const deleteVersion = async (versionId) => {
    const response = await api.delete(`/AssetVersions/${versionId}`);
    return response.data;
};