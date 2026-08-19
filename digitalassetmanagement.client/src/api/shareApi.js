import api from "./api";

export const shareAsset = async (data) => {
    // data: { assetId, sharedWithUserId, permission, expiresAt, message }
    const response = await api.post("/AssetShares/share", data);
    return response.data;
};

export const getMySharedAssets = async () => {
    const response = await api.get("/AssetShares/my-shares");
    return response.data;
};

export const getSentSharedAssets = async () => {
    const response = await api.get("/AssetShares/sent");
    return response.data;
};

export const updateShare = async (shareId, data) => {
    // data: { permission, expiresAt, status }
    const response = await api.put(`/AssetShares/${shareId}`, data);
    return response.data;
};

export const revokeShare = async (shareId) => {
    const response = await api.post(`/AssetShares/${shareId}/revoke`);
    return response.data;
};

export const deleteShare = async (shareId) => {
    const response = await api.delete(`/AssetShares/${shareId}`);
    return response.data;
};
