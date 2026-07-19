import api from "./api";

export const getAllFolders = async () => {
    const response = await api.get("/Folders");
    return response.data;
};

export const getFolderById = async (id) => {
    const response = await api.get(`/Folders/${id}`);
    return response.data;
};

export const createFolder = async (data) => {
    const response = await api.post("/Folders", data);
    return response.data;
};

export const updateFolder = async (id, data) => {
    const response = await api.put(`/Folders/${id}`, data);
    return response.data;
};

export const deleteFolder = async (id) => {
    const response = await api.delete(`/Folders/${id}`);
    return response.data;
};

export const emptyFolder = async (id) => {
    const response = await api.post(`/Folders/${id}/empty`);
    return response.data;
};

export const moveFolder = async (id, parentFolderId) => {
    const query = parentFolderId !== undefined && parentFolderId !== null ? `?parentFolderId=${parentFolderId}` : "";
    const response = await api.post(`/Folders/${id}/move${query}`);
    return response.data;
};

export const moveAssets = async (assetIds, folderId) => {
    const response = await api.post("/Folders/move-assets", { assetIds, folderId });
    return response.data;
};
