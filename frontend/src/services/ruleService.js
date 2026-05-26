import axios from 'axios';
import { tokenUtils } from '../utils/token';

const RULES_API_BASE_URL = 'http://localhost:8085/api/rules';

const rulesApi = axios.create({
  baseURL: RULES_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

rulesApi.interceptors.request.use((config) => {
  const token = tokenUtils.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const ruleService = {
  getRules: async () => {
    const response = await rulesApi.get('');
    return response.data;
  },
  saveRule: async (rule) => {
    const response = await rulesApi.post('', rule);
    return response.data;
  },
  updateRule: async (id, rule) => {
    const response = await rulesApi.put(`/${id}`, rule);
    return response.data;
  },
  deleteRule: async (id) => {
    const response = await rulesApi.delete(`/${id}`);
    return response.data;
  }
};

export default ruleService;
