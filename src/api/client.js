/**
 * src/api/client.js
 * Central API client. All pages import from here instead of mockData.
 * Set VITE_API_URL in .env.local (defaults to http://localhost:3001/api)
 */

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Generic fetch wrapper with error handling
async function apiFetch(path, options = {}) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    let errMsg = `API error ${res.status}`;
    try { errMsg = (await res.json()).error || errMsg; } catch {}
    throw new Error(errMsg);
  }
  return res.json();
}

// ── Dashboard ───────────────────────────────────────────────────────────────
export const dashboard = {
  getSummary: () => apiFetch('/dashboard/summary'),
};

// ── Animals ─────────────────────────────────────────────────────────────────
export const animals = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/animals${qs ? '?' + qs : ''}`);
  },
  get: (id) => apiFetch(`/animals/${id}`),
  create: (data) => apiFetch('/animals', { method: 'POST', body: data }),
  update: (id, data) => apiFetch(`/animals/${id}`, { method: 'PUT', body: data }),
  delete: (id) => apiFetch(`/animals/${id}`, { method: 'DELETE' }),
  addDisease: (id, disease) => apiFetch(`/animals/${id}/disease`, { method: 'POST', body: { disease } }),
  resolveDisease: (id, disease) => apiFetch(`/animals/${id}/disease/${encodeURIComponent(disease)}`, { method: 'DELETE' }),
  getHealthLogs: (id) => apiFetch(`/animals/${id}/health`),
  addHealthLog: (id, data) => apiFetch(`/animals/${id}/health`, { method: 'POST', body: data }),
};

// ── Farmers ─────────────────────────────────────────────────────────────────
export const farmers = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/farmers${qs ? '?' + qs : ''}`);
  },
  get: (id) => apiFetch(`/farmers/${id}`),
  create: (data) => apiFetch('/farmers', { method: 'POST', body: data }),
  update: (id, data) => apiFetch(`/farmers/${id}`, { method: 'PUT', body: data }),
  delete: (id) => apiFetch(`/farmers/${id}`, { method: 'DELETE' }),
  getMilkSummary: (id, days = 30) => apiFetch(`/farmers/${id}/milk-summary?days=${days}`),
};

// ── Milk ────────────────────────────────────────────────────────────────────
export const milk = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/milk${qs ? '?' + qs : ''}`);
  },
  getDaily: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/milk/daily${qs ? '?' + qs : ''}`);
  },
  getStats: (days = 30) => apiFetch(`/milk/stats?days=${days}`),
  create: (data) => apiFetch('/milk', { method: 'POST', body: data }),
  upsertDaily: (data) => apiFetch('/milk/daily', { method: 'POST', body: data }),
  update: (id, data) => apiFetch(`/milk/${id}`, { method: 'PUT', body: data }),
  delete: (id) => apiFetch(`/milk/${id}`, { method: 'DELETE' }),
};

// ── Vaccinations ─────────────────────────────────────────────────────────────
export const vaccinations = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/vaccinations${qs ? '?' + qs : ''}`);
  },
  getDue: (days = 14) => apiFetch(`/vaccinations/due?days=${days}`),
  get: (id) => apiFetch(`/vaccinations/${id}`),
  create: (data) => apiFetch('/vaccinations', { method: 'POST', body: data }),
  update: (id, data) => apiFetch(`/vaccinations/${id}`, { method: 'PUT', body: data }),
  delete: (id) => apiFetch(`/vaccinations/${id}`, { method: 'DELETE' }),
};

// ── Reports ──────────────────────────────────────────────────────────────────
export const reports = {
  farmer: (id, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/reports/farmer/${id}${qs ? '?' + qs : ''}`);
  },
  milkSummary: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/reports/milk-summary${qs ? '?' + qs : ''}`);
  },
  health: () => apiFetch('/reports/health'),
  vaccination: () => apiFetch('/reports/vaccination'),
};

export default { dashboard, animals, farmers, milk, vaccinations, reports };
