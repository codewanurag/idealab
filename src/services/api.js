const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(status, message, code = 'API_ERROR', details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const fallbackMessage =
      response.status === 502 || response.status === 503 || response.status === 504
        ? `Backend API is unavailable (HTTP ${response.status}). Make sure the backend server is running on port 4000.`
        : `Request failed with status ${response.status}.`;
    const errMsg = payload?.error?.message || fallbackMessage;
    const errCode = payload?.error?.code || 'API_ERROR';
    const errDetails = payload?.error?.details || null;
    throw new ApiError(response.status, errMsg, errCode, errDetails);
  }

  return payload?.data ?? payload;
}

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
};

export const scanApi = {
  start: (body) => request('/scans', { method: 'POST', body: JSON.stringify(body) }),
  list: () => request('/scans'),
  getById: (id) => request(`/scans/${encodeURIComponent(id)}`),
  getStatus: (id) => request(`/scans/${encodeURIComponent(id)}/status`),
  remove: (id) => request(`/scans/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export const websiteApi = {
  list: () => request('/websites'),
  create: (body) => request('/websites', { method: 'POST', body: JSON.stringify(body) }),
  remove: (id) => request(`/websites/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export const dashboardApi = {
  getStats: () => request('/dashboard/stats'),
};
