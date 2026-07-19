import api from "./api";

export const getFavorites = async () => {
    const response = await api.get("/Favorites");
    return response.data;
};

export const addFavorite = async (data) => {
    // data: { assetId }
    const response = await api.post("/Favorites", data);
    return response.data;
};

export const removeFavorite = async (assetId) => {
    const response = await api.delete(`/Favorites/${assetId}`);
    return response.data;
};

export const addAssetToFavorites = async (assetId) => {
    const response = await api.post(`/assets/${assetId}/favorite`);
    return response.data;
};

export const removeAssetFromFavorites = async (assetId) => {
    const response = await api.delete(`/assets/${assetId}/favorite`);
    return response.data;
};
