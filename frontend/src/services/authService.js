import axios from 'axios';
import { tokenUtils } from '../utils/token';

const AUTH_API_BASE_URL = 'http://localhost:8084/api/auth';

const authApi = axios.create({
  baseURL: AUTH_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Ajouter le token à chaque requête
authApi.interceptors.request.use(config => {
  const token = localStorage.getItem('telecom_jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (username, password) => {
    const response = await authApi.post('/login', { username, password });
    return response.data;
  },

  verifyOtp: async (username, otpCode) => {
    const response = await authApi.post('/verify-otp', { username, otpCode });
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await authApi.post('/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token, password) => {
    const response = await authApi.post('/reset-password', { token, password });
    return response.data;
  },

  changePassword: async (username, currentPassword, newPassword) => {
    const response = await authApi.post('/change-password', { username, currentPassword, newPassword });
    return response.data;
  },

  getProfile: async () => {
    const response = await authApi.get('/profile');
    return response.data;
  },

  updateProfile: async (fullName, email, department) => {
    const response = await authApi.put('/profile', { fullName, email, department });
    return response.data;
  },
  
  logout: async () => {
    // Session côté client
    tokenUtils.removeToken();
    localStorage.removeItem('telecom_user');
    localStorage.removeItem('telecom_jwt');
  },
  
  getCurrentUser: async () => {
    return JSON.parse(localStorage.getItem('telecom_user'));
  }
};

export default authService;