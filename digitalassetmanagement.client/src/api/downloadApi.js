import api from "./api";

// ===============================
// Download Asset (Record Download)
// ===============================
export const downloadAsset = async (assetId) => {

    const response = await api.post(
        `/AssetDownloads/${assetId}`
    );

    return response.data;

};

// ===============================
// Get All Download History
// ===============================
export const getAllDownloads = async () => {

    const response = await api.get(
        "/AssetDownloads"
    );

    return response.data;

};

// ===============================
// Get Download History By Asset
// ===============================
export const getDownloadsByAsset = async (assetId) => {

    const response = await api.get(
        `/AssetDownloads/asset/${assetId}`
    );

    return response.data;

};

// ===============================
// Get Download History By User
// ===============================
export const getDownloadsByUser = async (userId) => {

    const response = await api.get(
        `/AssetDownloads/user/${userId}`
    );

    return response.data;

};