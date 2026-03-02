import axios from 'axios';

// In development, Vite proxies /api to localhost:5000.
// In production, use the VITE_API_URL env var (Render backend URL).
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor: Attach JWT ──────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('internova_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: Handle Errors ──────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('internova_token');
      localStorage.removeItem('internova_user');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ─────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

// ─── Attendance API ───────────────────────────────────────
export const attendanceAPI = {
  timeIn: (notes = '') => api.post('/attendance/time-in', { notes }),
  timeOut: () => api.put('/attendance/time-out'),
  getLogs: (params) => api.get('/attendance/logs', { params }),
  getSummary: () => api.get('/attendance/summary'),
  downloadReport: () =>
    api.get('/attendance/report', { responseType: 'blob' }),
};

// ─── Admin API ────────────────────────────────────────────
export const adminAPI = {
  getStudents: (params) => api.get('/admin/students', { params }),
  getStudentLogs: (id) => api.get(`/admin/students/${id}/logs`),
  getOverview: () => api.get('/admin/overview'),
  downloadStudentReport: (id) =>
    api.get(`/admin/report/${id}`, { responseType: 'blob' }),
};

export default api;
