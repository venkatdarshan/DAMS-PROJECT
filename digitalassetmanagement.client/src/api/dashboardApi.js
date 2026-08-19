import api from "./api";

// Dashboard Summary Cards
export const getDashboardSummary = async () => {
    const response = await api.get("/Dashboard/summary");
    return response.data;
};

// Category Chart
export const getCategoryChart = async () => {
    const response = await api.get("/Dashboard/category-chart");
    return response.data;
};

// File Type Chart
export const getFileTypeChart = async () => {
    const response = await api.get("/Dashboard/filetype-chart");
    return response.data;
};

// Monthly Uploads Chart
export const getMonthlyUploads = async () => {
    const response = await api.get("/Dashboard/monthly-uploads");
    return response.data;
};

// Storage Usage
export const getStorageUsage = async () => {
    const response = await api.get("/Dashboard/storage");
    return response.data;
};

// Recent Assets
export const getRecentAssets = async () => {
    const response = await api.get("/Dashboard/recent-assets");
    return response.data;
};

// Favorites dashboard data
export const getDashboardFavorites = async () => {
    const response = await api.get("/Dashboard/favorites");
    return response.data;
};

// AI Analytics dashboard data
export const getDashboardAiAnalytics = async () => {
    const response = await api.get("/Dashboard/ai-analytics");
    return response.data;
};