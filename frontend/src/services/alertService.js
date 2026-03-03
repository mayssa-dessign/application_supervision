import api from './api';

export const alertService = {
  getAll: async (params = {}) => {
    const response = await api.get('/alerts', { params });
    return response.data;
  },
  resolve: async (id) => {
    const response = await api.patch(`/alerts/${id}/resolve`);
    return response.data;
  },
  getActiveAlerts: async () => {
    const response = await api.get('/alerts/active');
    return response.data;
  }
};