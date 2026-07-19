import api from "./api";

export const getMyNotifications = async () => {
    const response = await api.get("/Notifications");
    return response.data;
};

export const markAsRead = async (id) => {
    const response = await api.put(`/Notifications/${id}/read`);
    return response.data;
};

export const deleteNotification = async (id) => {
    const response = await api.delete(`/Notifications/${id}`);
    return response.data;
};
