import axios from 'axios';

const API_URL = 'http://localhost:8084/api/users';

// Récupérer le token depuis le localStorage (si nécessaire pour les futures sécurisations)
const getAuthHeader = () => {
    const token = localStorage.getItem('telecom_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const usersService = {
    getAll: async () => {
        const response = await axios.get(API_URL, { headers: getAuthHeader() });
        return response.data;
    },

    create: async (userData) => {
        const response = await axios.post(API_URL, userData, { headers: getAuthHeader() });
        return response.data;
    },

    toggleStatus: async (userId) => {
        const response = await axios.put(`${API_URL}/${userId}/status`, {}, { headers: getAuthHeader() });
        return response.data;
    },

    update: async (userId, userData) => {
        const response = await axios.put(`${API_URL}/${userId}`, userData, { headers: getAuthHeader() });
        return response.data;
    },

    delete: async (userId) => {
        const response = await axios.delete(`${API_URL}/${userId}`, { headers: getAuthHeader() });
        return response.data;
    }
};
