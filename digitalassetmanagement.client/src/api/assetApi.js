import api from "./api";

export const getAssets = async () => {
    const response = await api.get("/assets");
    return response.data;
};

export const getAssetById = async (id) => {
    const response = await api.get(`/assets/${id}`);
    return response.data;
};

export const createAsset = async (formData) => {
    const response = await api.post(
        "/assets",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );

    return response.data;
};

export const updateAsset = async (id, data) => {
    const response = await api.put(
        `/assets/${id}`,
        data
    );

    return response.data;
};

export const deleteAsset = async (id) => {
    const response = await api.delete(
        `/assets/${id}`
    );

    return response.data;
};

export const uploadAssetVersion = async (id, file) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post(
        `/assets/${id}/version`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );
    return response.data;
};

export const searchAssets = async (data) => {
    const response = await api.get(
        "/assets/search",
        { params: data }
    );

    return response.data;
};

// ===============================
// Secure Download API
// ===============================
export const downloadAsset = async (id) => {
    const response = await api.get(
        `/assets/${id}/download`,
        {
            responseType: "blob"
        }
    );

    return response.data;
};

// ===========================
// Download Asset File
// ===========================

export const downloadAssetFile = async (assetId) => {

    const response = await api.get(

        `/Assets/${assetId}/download`,

        {

            responseType: "blob"

        }

    );

    return response.data;

};

export const openAssetFile = async (assetId) => {
    const response = await api.get(
        `/assets/${assetId}/open`,
        {
            responseType: "blob"
        }
    );
    return response.data;
};

export const getSearchSuggestions = async (query) => {
    const response = await api.get(`/assets/autocomplete?q=${encodeURIComponent(query || "")}`);
    return response.data;
};

export const reindexAssets = async () => {
    const response = await api.post("/assets/reindex");
    return response.data;
};