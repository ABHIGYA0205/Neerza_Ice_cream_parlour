import axios from 'axios';

const API_BASE_URL = typeof window === 'undefined'
  ? process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'
  : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Pages are cached for speed, so tell the website when the shop changes.
// Moving an order along changes the stock count too.
const shopData = /^\/(products|categories|banners|range|orders\/)/;
api.interceptors.response.use((response) => {
  const { method, url, headers } = response.config;
  if (typeof window !== 'undefined' && method !== 'get' && shopData.test(url)) {
    fetch('/refresh-shop', { method: 'POST', headers: { Authorization: headers.Authorization || '' }, keepalive: true })
      .catch(() => { /* The cached copy also expires by itself after a minute. */ });
  }
  return response;
});

// API methods
export const productAPI = {
  getAll: (params, config) => api.get('/products', { ...config, params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  bulkStock: (updates) => api.patch('/products/bulk-stock', { updates }),
  setAvailability: (ids, availability) => api.patch('/products/availability', { ids, availability }),
};

// Amul range items the shop has removed from its site
export const rangeAPI = {
  getHidden: () => api.get('/range/hidden'),
  hide: (ids) => api.patch('/range/hidden', { hide: ids }),
  show: (ids) => api.patch('/range/hidden', { show: ids }),
};

// Products customers have asked the shop to get
export const requestAPI = {
  create: (data) => api.post('/requests', data, { timeout: 40000 }),
  getAll: () => api.get('/requests'),
  setStatus: (id, status) => api.patch(`/requests/${id}`, { status }),
  delete: (id) => api.delete(`/requests/${id}`),
};

// Pickup orders. Customers' orders are sent by lib/order.js.
export const orderAPI = {
  getAll: () => api.get('/orders'),
  getWaiting: () => api.get('/orders/waiting'),
  setStatus: (id, status) => api.patch(`/orders/${id}`, { status }),
  delete: (id) => api.delete(`/orders/${id}`),
};

// Telegram messages to the shop's phones
export const alertAPI = {
  get: () => api.get('/alerts'),
  find: () => api.post('/alerts/find'),
  add: (chat) => api.post('/alerts', chat),
  test: () => api.post('/alerts/test'),
  remove: (chatId) => api.delete(`/alerts/${chatId}`),
};

// The API server sleeps when idle. Call this early so it is awake when needed.
export const wakeServer = () => { api.get('/health').catch(() => {}); };

export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const bannerAPI = {
  getAll: (all) => api.get('/banners', { params: { all } }),
  create: (data) => api.post('/banners', data),
  update: (id, data) => api.put(`/banners/${id}`, data),
  delete: (id) => api.delete(`/banners/${id}`),
};

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const uploadAPI = {
  single: (formData) => api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export default api;
