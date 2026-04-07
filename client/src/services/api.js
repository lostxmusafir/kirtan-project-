import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const userAPI = {
  getProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  getUserArts: (id) => api.get(`/users/${id}/arts`),
  follow: (id) => api.post(`/users/${id}/follow`),
  checkFollowing: (id) => api.get(`/users/${id}/following`),
};

export const artAPI = {
  getAll: (params) => api.get('/arts', { params }),
  getOne: (id) => api.get(`/arts/${id}`),
  create: (formData) => api.post('/arts', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/arts/${id}`),
  like: (id) => api.post(`/arts/${id}/like`),
  checkLiked: (id) => api.get(`/arts/${id}/liked`),
};

export const commentAPI = {
  getByArt: (artId) => api.get(`/comments/art/${artId}`),
  create: (data) => api.post('/comments', data),
  delete: (id) => api.delete(`/comments/${id}`),
};

export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getOne: (id) => api.get(`/categories/${id}`),
  getArts: (id, params) => api.get(`/categories/${id}/arts`, { params }),
};

export default api;
