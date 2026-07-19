import api from "./api";

export const getAllUsers = async (params) => {
    const response = await api.get("/users", { params });
    return response.data;
};

export const getUserStats = async () => {
    const response = await api.get("/users/stats");
    return response.data;
};

export const createUser = async (userData) => {
    const response = await api.post("/users", userData);
    return response.data;
};

export const updateUser = async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
};

export const deleteUser = async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
};

export const getRoles = async () => {
    const response = await api.get("/users/roles");
    return response.data;
};

export const resetUserPassword = async (id, newPassword) => {
    const response = await api.post(`/users/${id}/reset-password`, { newPassword });
    return response.data;
};
