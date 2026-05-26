import api from './api';

export const ordersService = {
  getAll: async (params = {}) => {
    const response = await api.get('/commandes', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/commandes/${id}`);
    return response.data;
  },
  getStats: async () => {
    const response = await api.get('/commandes/stats');
    return response.data;
  },
  getStatsByMarket: async (market) => {
    const response = await api.get(`/commandes/stats/${market}`);
    return response.data;
  },
  getFailed: async (limit = 10) => {
    const response = await api.get(`/commandes/failed?limit=${limit}`);
    return response.data;
  }
};

export default ordersService;