import api from "./api";

export const getReportsData = async (startDate, endDate) => {
    try {
        const response = await api.get("/Reports/data", {
            params: { startDate, endDate }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};
