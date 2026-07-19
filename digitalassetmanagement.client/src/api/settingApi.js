import api from "./api";

export const getAllSettings = async () => {
    const response = await api.get("/Settings");
    return response.data;
};

export const getSettingById = async (id) => {
    const response = await api.get(`/Settings/${id}`);
    return response.data;
};

export const createSetting = async (data) => {
    const response = await api.post("/Settings", data);
    return response.data;
};

export const updateSetting = async (id, data) => {
    const response = await api.put(`/Settings/${id}`, data);
    return response.data;
};

export const deleteSetting = async (id) => {
    const response = await api.delete(`/Settings/${id}`);
    return response.data;
};
