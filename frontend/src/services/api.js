import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/users/token/refresh/`, {
            refresh: refreshToken,
          });
          
          const { access } = response.data.data || response.data;
          localStorage.setItem('access_token', access);
          
          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth Service
export const authService = {
  register: async (data) => {
    const response = await api.post('/users/register/', data);
    return response.data;
  },
  
  login: async (email, password) => {
    const response = await api.post('/users/login/', { email, password });
    if (response.data.data) {
      localStorage.setItem('access_token', response.data.data.access);
      localStorage.setItem('refresh_token', response.data.data.refresh);
    }
    return response.data;
  },
  
  logout: async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      try {
        await api.post('/users/logout/', { refresh: refreshToken });
      } catch (e) {
        console.log('Logout error:', e);
      }
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
  
  getProfile: async () => {
    const response = await api.get('/users/profile/');
    return response.data;
  },
  
  updateProfile: async (data) => {
    const response = await api.patch('/users/profile/', data);
    return response.data;
  },
  
  changePassword: async (data) => {
    const response = await api.post('/users/change-password/', data);
    return response.data;
  },
};

// Employee Service
export const employeeService = {
  getAll: async (params = {}) => {
    const response = await api.get('/employees/', { params });
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/employees/${id}/`);
    return response.data;
  },
  
  create: async (data) => {
    const response = await api.post('/employees/', data);
    return response.data;
  },
  
  update: async (id, data) => {
    const response = await api.patch(`/employees/${id}/`, data);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/employees/${id}/`);
    return response.data;
  },
  
  getStats: async () => {
    const response = await api.get('/employees/stats/');
    return response.data;
  },
};

// Attendance Service
export const attendanceService = {
  getAll: async (params = {}) => {
    const response = await api.get('/hrm/attendances/', { params });
    return response.data;
  },
  
  checkIn: async (data = {}) => {
    const response = await api.post('/hrm/attendances/check_in/', data);
    return response.data;
  },
  
  checkOut: async (data = {}) => {
    const response = await api.post('/hrm/attendances/check_out/', data);
    return response.data;
  },
  
  getToday: async () => {
    const response = await api.get('/hrm/attendances/today/');
    return response.data;
  },
  
  getSummary: async () => {
    const response = await api.get('/hrm/attendances/summary/');
    return response.data;
  },
};

// Leave Service
export const leaveService = {
  getAll: async (params = {}) => {
    const response = await api.get('/hrm/leaves/', { params });
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/hrm/leaves/${id}/`);
    return response.data;
  },
  
  create: async (data) => {
    const response = await api.post('/hrm/leaves/', data);
    return response.data;
  },
  
  update: async (id, data) => {
    const response = await api.patch(`/hrm/leaves/${id}/`, data);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/hrm/leaves/${id}/`);
    return response.data;
  },
  
  approve: async (id, remarks = '') => {
    const response = await api.post(`/hrm/leaves/${id}/approve/`, { remarks });
    return response.data;
  },
  
  reject: async (id, remarks = '') => {
    const response = await api.post(`/hrm/leaves/${id}/reject/`, { remarks });
    return response.data;
  },
  
  getPendingCount: async () => {
    const response = await api.get('/hrm/leaves/pending_count/');
    return response.data;
  },
};

// Job Service
export const jobService = {
  getAll: async (params = {}) => {
    const response = await api.get('/hrm/jobs/', { params });
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/hrm/jobs/${id}/`);
    return response.data;
  },
  
  create: async (data) => {
    const response = await api.post('/hrm/jobs/', data);
    return response.data;
  },
  
  update: async (id, data) => {
    const response = await api.patch(`/hrm/jobs/${id}/`, data);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/hrm/jobs/${id}/`);
    return response.data;
  },
  
  getMyPostings: async () => {
    const response = await api.get('/hrm/jobs/my_postings/');
    return response.data;
  },
  
  getApplications: async (id) => {
    const response = await api.get(`/hrm/jobs/${id}/applications/`);
    return response.data;
  },
};

// Application Service
export const applicationService = {
  getAll: async (params = {}) => {
    const response = await api.get('/hrm/applications/', { params });
    return response.data;
  },
  
  getMyApplications: async () => {
    const response = await api.get('/hrm/applications/my_applications/');
    return response.data;
  },
  
  apply: async (data) => {
    const response = await api.post('/hrm/applications/', data);
    return response.data;
  },
  
  updateStatus: async (id, data) => {
    const response = await api.post(`/hrm/applications/${id}/update_status/`, data);
    return response.data;
  },
  
  getPendingCount: async () => {
    const response = await api.get('/hrm/applications/pending_count/');
    return response.data;
  },
};

// Dashboard Service
export const dashboardService = {
  getStats: async () => {
    const response = await api.get('/hrm/dashboard/');
    return response.data;
  },
};

export default api;
