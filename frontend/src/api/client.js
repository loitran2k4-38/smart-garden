const API_BASE = '';

export async function fetchWithAuth(url, options = {}) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Unauthorized');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  const response = await fetch(`${API_BASE}${url}`, { ...options, headers });

  if (response.status === 401) {
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('unauthorized'));
    throw new Error('Unauthorized');
  }

  return response;
}

// Auth
export const authApi = {
  login: (username, password) =>
    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    }),

  register: (username, email, password) =>
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    }),

  me: () => fetchWithAuth('/api/auth/me'),

  changePassword: (oldPassword, newPassword) =>
    fetchWithAuth('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    }),

  getUsers: () => fetchWithAuth('/api/auth/users'),
};

// Devices
export const devicesApi = {
  list: () => fetchWithAuth('/api/devices'),
  get: (deviceId) => fetchWithAuth(`/api/devices/${deviceId}`),
  update: (deviceId, data) =>
    fetchWithAuth(`/api/devices/${deviceId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (deviceId) =>
    fetchWithAuth(`/api/devices/${deviceId}`, { method: 'DELETE' }),
  approve: (deviceId) =>
    fetchWithAuth(`/api/devices/${deviceId}/approve`, { method: 'POST' }),
  share: (deviceId, userIds) =>
    fetchWithAuth(`/api/devices/${deviceId}/share`, {
      method: 'POST',
      body: JSON.stringify({ userIds }),
    }),
  removeShare: (deviceId, userId) =>
    fetchWithAuth(`/api/devices/${deviceId}/share/${userId}`, { method: 'DELETE' }),
};

// Dashboard
export const dashboardApi = {
  currentData: (deviceId) => fetchWithAuth(`/api/current-data?deviceId=${deviceId}`),
  threshold: (deviceId) => fetchWithAuth(`/api/threshold?deviceId=${deviceId}`),
  setThreshold: (deviceId, start, stop) =>
    fetchWithAuth('/api/threshold', {
      method: 'POST',
      body: JSON.stringify({ start, stop, deviceId }),
    }),
};

// Schedules
export const schedulesApi = {
  list: (deviceId) => fetchWithAuth(`/api/schedules?deviceId=${deviceId}`),
  create: (data) =>
    fetchWithAuth('/api/schedules', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) =>
    fetchWithAuth(`/api/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchWithAuth(`/api/schedules/${id}`, { method: 'DELETE' }),
};

// Charts & Stats
export const dataApi = {
  chartData: (deviceId, period) =>
    fetchWithAuth(`/api/chart-data?period=${period}&deviceId=${deviceId}`),
  pumpStats: (deviceId, period) =>
    fetchWithAuth(`/api/pump-stats?period=${period}&deviceId=${deviceId}`),
  pumpHistory: (deviceId) =>
    fetchWithAuth(`/api/pump-history?deviceId=${deviceId}`),
};
