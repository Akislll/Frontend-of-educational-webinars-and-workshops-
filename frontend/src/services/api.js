const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

function getAuthHeaders() {
  const raw = localStorage.getItem('eduweb-auth');
  if (!raw) return {};
  try {
    const { token } = JSON.parse(raw);
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, auth = true, headers = {} } = options;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(auth ? getAuthHeaders() : {}),
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = data?.message || data?.error || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  get: (path, auth = true) => apiRequest(path, { method: 'GET', auth }),
  post: (path, body, auth = true) => apiRequest(path, { method: 'POST', body, auth }),
  put: (path, body, auth = true) => apiRequest(path, { method: 'PUT', body, auth }),
  patch: (path, body, auth = true) => apiRequest(path, { method: 'PATCH', body, auth }),
  delete: (path, auth = true) => apiRequest(path, { method: 'DELETE', auth })
};

export { API_BASE_URL };
