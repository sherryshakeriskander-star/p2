import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1'
});

// Add a request interceptor to attach the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Auth ---
export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data.data; // { user, token }
};

export const signup = async (userData) => {
  const response = await api.post('/auth/signup', userData);
  return response.data.data;
};

// --- Users ---
export const fetchUsers = async () => {
  const response = await api.get('/users');
  return response.data.data; // The backend wraps responses in { success: true, data: [...] }
};

export const createUser = async (userData) => {
  const response = await api.post('/users', userData);
  return response.data.data;
};

export const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`);
  return response.data.data;
};

// --- Settings ---
export const fetchSettings = async () => {
  const response = await api.get('/settings');
  return response.data.data;
};

export const updateSettings = async (settingsData) => {
  const response = await api.put('/settings', settingsData);
  return response.data.data;
};

// --- Tasks ---
export const fetchTasks = async (userId) => {
  const response = await api.get(`/users/${userId}/tasks`);
  return response.data.data;
};

export const createTask = async (taskData) => {
  const response = await api.post('/tasks', taskData);
  return response.data.data;
};

export const updateTask = async (id, taskData) => {
  const response = await api.put(`/tasks/${id}`, taskData);
  return response.data.data;
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data.data;
};
