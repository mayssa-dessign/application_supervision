import axios from 'axios';
import { tokenUtils } from '../utils/token';

const ALERT_API_BASE_URL = 'http://localhost:8085/api/alertes';

const alertApi = axios.create({
  baseURL: ALERT_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

alertApi.interceptors.request.use((config) => {
  const token = tokenUtils.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const alertService = {
  getAll: async () => {
    const response = await alertApi.get('');
    return response.data;
  },
  getActives: async () => {
    const response = await alertApi.get('/actives');
    return response.data;
  },
  getStats: async () => {
    const response = await alertApi.get('/stats');
    return response.data;
  },
  triggerManualCheck: async () => {
    const response = await alertApi.post('/verifier');
    return response.data;
  },
  acknowledge: async (id) => {
    const response = await alertApi.put(`/${id}/acquitter`);
    return response.data;
  }
};

export default alertService;