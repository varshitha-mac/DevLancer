import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request when present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth-logout'));
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  forgotPassword: (data) => api.post('/api/auth/forgot-password', data),
  resendOtp: (data) => api.post('/api/auth/resend-otp', data),
  resetPassword: (data) => api.post('/api/auth/reset-password', data),
  changePassword: (data) => api.post('/api/auth/change-password', data),
};

// Tasks
export const tasksApi = {
  list: (params) => api.get('/api/tasks', { params }),
  getById: (id) => api.get(`/api/tasks/${id}`),
  create: (data) => api.post('/api/tasks', data),
  update: (id, data) => api.put(`/api/tasks/${id}`, data),
  updateStatus: (id, data) => api.put(`/api/tasks/${id}/status`, data),
  submitProject: (id, formData) => api.post(`/api/tasks/${id}/submit`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getSubmission: (id) => api.get(`/api/tasks/${id}/submission`),
  myTasks: () => api.get('/api/tasks/my'),
  portfolio: (userId) => api.get(`/api/tasks/portfolio/${userId}`),
};

// Applications
export const applicationsApi = {
  apply: (data) => api.post('/api/applications/apply', data),
  updateStatus: (id, data) => api.put(`/api/applications/${id}/status`, data),
  byTask: (taskId) => api.get(`/api/applications/task/${taskId}`),
  my: (params) => api.get('/api/applications/my', { params }),
  hasApplied: (taskId) => api.get(`/api/applications/has-applied/${taskId}`),
};

// Dashboard
export const dashboardApi = {
  stats: () => api.get('/api/dashboard/stats'),
};

// Notifications
export const notificationsApi = {
  list: (limit = 20) => api.get('/api/notifications', { params: { limit } }),
  markRead: (id) => api.put(`/api/notifications/${id}/read`),
  unreadCount: () => api.get('/api/notifications/unread-count'),
};

// Chatbot
export const chatbotApi = {
  send: (data) => api.post('/api/chatbot/message', data),
};

export const certificatesApi = {
  my: () => api.get('/api/certificates/my'),
  byTask: (taskId) => api.get(`/api/certificates/task/${taskId}`),
};
