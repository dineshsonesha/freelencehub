import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Configure axios defaults
axios.defaults.baseURL = 'http://localhost:5000';

// Add request interceptor to include token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Job APIs
export const jobAPI = {
  getAll: (params) => axios.get(`${API_URL}/jobs`, { params }),
  getById: (id) => axios.get(`${API_URL}/jobs/${id}`),
  create: (data) => axios.post(`${API_URL}/jobs`, data),
  update: (id, data) => axios.put(`${API_URL}/jobs/${id}`, data),
  delete: (id) => axios.delete(`${API_URL}/jobs/${id}`),
  submitProposal: (jobId, data) => axios.post(`${API_URL}/jobs/${jobId}/proposals`, data),
  updateProposal: (jobId, proposalId, data) => 
    axios.put(`${API_URL}/jobs/${jobId}/proposals/${proposalId}`, data),
  getMyJobs: () => axios.get(`${API_URL}/jobs/my/jobs`)
};

// Project APIs
export const projectAPI = {
  getAll: (params) => axios.get(`${API_URL}/projects`, { params }),
  getById: (id) => axios.get(`${API_URL}/projects/${id}`),
  create: (data) => axios.post(`${API_URL}/projects`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, data) => axios.put(`${API_URL}/projects/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => axios.delete(`${API_URL}/projects/${id}`),
  like: (id) => axios.put(`${API_URL}/projects/${id}/like`)
};

// User APIs
export const userAPI = {
  getDevelopers: (params) => axios.get(`${API_URL}/users/developers`, { params }),
  getById: (id) => axios.get(`${API_URL}/users/${id}`),
  updateProfile: (data) => axios.put(`${API_URL}/users/profile`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: (params) => axios.get(`${API_URL}/users`, { params }),
  toggleActive: (id) => axios.put(`${API_URL}/users/${id}/toggle-active`)
};

// Message APIs
export const messageAPI = {
  getConversations: () => axios.get(`${API_URL}/messages/conversations`),
  getMessages: (userId) => axios.get(`${API_URL}/messages/${userId}`),
  send: (data) => axios.post(`${API_URL}/messages`, data),
  flag: (id, reason) => axios.put(`${API_URL}/messages/${id}/flag`, { flagReason: reason }),
  getFlagged: () => axios.get(`${API_URL}/messages/admin/flagged`)
};

// AI APIs
export const aiAPI = {
  suggestDevelopers: (data) => axios.post(`${API_URL}/ai/suggest-developers`, data)
};

// Marketplace APIs
export const marketplaceAPI = {
  getAll: (params) => axios.get(`${API_URL}/marketplace`, { params }),
  getById: (id) => axios.get(`${API_URL}/marketplace/${id}`),
  create: (data) => axios.post(`${API_URL}/marketplace`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, data) => axios.put(`${API_URL}/marketplace/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => axios.delete(`${API_URL}/marketplace/${id}`),
  getMyItems: () => axios.get(`${API_URL}/marketplace/seller/my-items`),
  purchase: (id) => axios.post(`${API_URL}/marketplace/${id}/purchase`),
  addReview: (id, data) => axios.post(`${API_URL}/marketplace/${id}/review`, data),
  getPurchases: () => axios.get(`${API_URL}/marketplace/user/purchases`)
};
