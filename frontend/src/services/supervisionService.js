import axios from 'axios';
import { tokenUtils } from '../utils/token';

const SUPERVISION_API_BASE_URL = 'http://localhost:8083/api/supervision';

const supervisionApi = axios.create({
  baseURL: SUPERVISION_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

supervisionApi.interceptors.request.use((config) => {
  const token = tokenUtils.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const supervisionService = {
  getStatus: async () => {
    const response = await supervisionApi.get('/status');
    return response.data;
  },
  getIncidents: async () => {
    const response = await supervisionApi.get('/incidents');
    return response.data;
  }
};

export default supervisionService;
