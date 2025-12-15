import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  getProfile: () => api.get('/auth/profile/'),
  getUsers: () => api.get('/auth/users/'),
  updateProfile: (formData) => api.patch('/auth/profile/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  changePassword: (passwordData) => api.post('/auth/change-password/', passwordData),
};

// Chat API
export const chatAPI = {
  getRooms: () => api.get('/chat/rooms/'),
  getMessages: (roomId) => api.get(`/chat/rooms/${roomId}/messages/`),
  createChat: (userId) => api.post('/chat/create/', { user_id: userId }),
  sendFileMessage: (roomId, formData) => api.post(`/chat/rooms/${roomId}/send-file/`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  markAsRead: (roomId) => api.post(`/chat/rooms/${roomId}/mark-read/`),
};

export default api;