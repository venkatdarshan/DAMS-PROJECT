import api from "./api";

export const shareAsset = async (data) => {
    // data: { assetId, sharedWithUserId, permission }
    const response = await api.post("/AssetShares/share", data);
    return response.data;
};

export const getMySharedAssets = async () => {
    const response = await api.get("/AssetShares/my-shares");
    return response.data;
};
