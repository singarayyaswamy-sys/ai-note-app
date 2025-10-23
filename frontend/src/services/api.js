import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const validateUrl = (url) => {
  try {
    const parsedUrl = new URL(url, API_BASE_URL);
    if (!parsedUrl.origin.includes('localhost') && !parsedUrl.origin.includes(window.location.hostname)) {
      console.warn('Potential SSRF attempt blocked:', url);
      return false;
    }
    return true;
  } catch (e) {
    return true; // Relative URLs are safe
  }
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (config.url && !validateUrl(config.url)) {
      return Promise.reject(new Error('Invalid URL'));
    }
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    
    if (status === 401) {
      console.warn('Unauthorized, redirecting to login');
      useAuthStore.getState().logout();
      window.location.href = '/login';
    } else if (status === 403) {
      console.error('Forbidden access');
    } else if (status >= 500) {
      console.error('Server error:', error.response?.data);
    } else if (error.code === 'ECONNABORTED') {
      console.error('Request timeout');
    }
    
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  refreshToken: () => api.post('/auth/refresh'),
};

const sanitizeId = (id) => {
  if (!id || typeof id !== 'string') throw new Error('Invalid ID');
  return encodeURIComponent(id);
};

export const meetingAPI = {
  create: (data) => api.post('/meetings', data),
  getAll: () => api.get('/meetings'),
  getById: (id) => api.get(`/meetings/${sanitizeId(id)}`),
  update: (id, data) => api.put(`/meetings/${sanitizeId(id)}`, data),
  delete: (id) => api.delete(`/meetings/${sanitizeId(id)}`),
  startRecording: (id) => api.post(`/meetings/${sanitizeId(id)}/record`),
  stopRecording: (id) => api.post(`/meetings/${sanitizeId(id)}/stop`),
};

export const transcriptionAPI = {
  getByMeeting: (meetingId) => api.get(`/transcriptions/meeting/${sanitizeId(meetingId)}`),
  getById: (id) => api.get(`/transcriptions/${sanitizeId(id)}`),
  update: (id, data) => api.put(`/transcriptions/${sanitizeId(id)}`, data),
  export: (id, format) => api.get(`/transcriptions/${sanitizeId(id)}/export?format=${encodeURIComponent(format)}`),
};

export const summaryAPI = {
  generate: (transcriptionId) => api.post(`/summaries/generate`, { transcriptionId: sanitizeId(transcriptionId) }),
  getById: (id) => api.get(`/summaries/${sanitizeId(id)}`),
  regenerate: (id, options) => api.post(`/summaries/${sanitizeId(id)}/regenerate`, options),
};

export const actionItemAPI = {
  getByMeeting: (meetingId) => api.get(`/action-items/meeting/${sanitizeId(meetingId)}`),
  create: (data) => api.post('/action-items', data),
  update: (id, data) => api.put(`/action-items/${sanitizeId(id)}`, data),
  delete: (id) => api.delete(`/action-items/${sanitizeId(id)}`),
  markComplete: (id) => api.patch(`/action-items/${sanitizeId(id)}/complete`),
};

export const integrationAPI = {
  getAll: () => api.get('/integrations'),
  connect: (provider, credentials) => api.post(`/integrations/${sanitizeId(provider)}/connect`, credentials),
  disconnect: (provider) => api.post(`/integrations/${sanitizeId(provider)}/disconnect`),
  sync: (provider) => api.post(`/integrations/${sanitizeId(provider)}/sync`),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getSettings: () => api.get('/users/settings'),
  updateSettings: (data) => api.put('/users/settings', data),
};

export default api;
