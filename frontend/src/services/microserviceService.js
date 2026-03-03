import api from './api';

export const microserviceService = {
  getAll: async () => {
    const response = await api.get('/microservices');
    return response.data;
  },
  getHealth: async () => {
    const response = await api.get('/microservices/health');
    return response.data;
  },
  getMetrics: async (serviceName) => {
    const response = await api.get(`/microservices/${serviceName}/metrics`);
    return response.data;
  }
};