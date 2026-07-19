import api from "./api";

export const getAllActivityLogs = async () => {
    const response = await api.get("/ActivityLogs");
    return response.data;
};

export const getActivityLogById = async (id) => {
    const response = await api.get(`/ActivityLogs/${id}`);
    return response.data;
};

export const deleteActivityLog = async (id) => {
    const response = await api.delete(`/ActivityLogs/${id}`);
    return response.data;
};
