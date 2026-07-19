import api from "./api";

export const getAllTags = async () => {
    const response = await api.get("/Tags");
    return response.data;
};

export const getTagById = async (id) => {
    const response = await api.get(`/Tags/${id}`);
    return response.data;
};

export const createTag = async (data) => {
    const response = await api.post("/Tags", data);
    return response.data;
};

export const updateTag = async (id, data) => {
    const response = await api.put(`/Tags/${id}`, data);
    return response.data;
};

export const deleteTag = async (id) => {
    const response = await api.delete(`/Tags/${id}`);
    return response.data;
};
