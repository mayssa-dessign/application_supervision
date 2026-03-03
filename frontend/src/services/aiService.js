import api from './api';

export const aiService = {
  query: async (question, context = {}) => {
    const response = await api.post('/ai/query', { question, context });
    return response.data;
  },
  getConversationHistory: async () => {
    const response = await api.get('/ai/history');
    return response.data;
  }
};