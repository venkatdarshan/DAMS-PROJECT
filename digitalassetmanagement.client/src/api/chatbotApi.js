import api from "./api";

/**
 * Sends a user message to the backend DAMS AI chatbot.
 * @param {string} message - User query message
 * @returns {Promise<object>} Chatbot response containing { response, navigateUrl, createdAt }
 */
export const sendChatMessage = async (message) => {
    try {
        const response = await api.post("/Chatbot/message", { message });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};
