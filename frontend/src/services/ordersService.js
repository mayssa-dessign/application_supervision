import api from './api';

export const ordersService = {
  getAll: async (params = {}) => {
    const response = await api.get('/orders', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },
  getStats: async () => {
    const response = await api.get('/orders/stats');
    return response.data;
  },
  getByMarket: async (market) => {
    const response = await api.get(`/orders/market/${market}`);
    return response.data;
  }
};