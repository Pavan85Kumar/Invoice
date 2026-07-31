const API_BASE = import.meta.env.VITE_API_URL || '';

async function fetchWithError(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Health check
  health: () => fetchWithError('/api/health'),

  // Upload
  uploadInvoice: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return fetchWithError('/api/upload', {
      method: 'POST',
      body: formData,
    });
  },

  // Invoices
  getInvoices: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchWithError(`/api/invoices${query ? `?${query}` : ''}`);
  },

  getInvoice: (id) => fetchWithError(`/api/invoices/${id}`),

  updateInvoice: (id, data) => fetchWithError(`/api/invoices/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }),

  deleteInvoice: (id) => fetchWithError(`/api/invoices/${id}`, {
    method: 'DELETE',
  }),

  // Analytics
  getAnalytics: () => fetchWithError('/api/analytics'),

  // File
  getInvoiceFileUrl: (id) => `/api/invoices/${id}/file`,
};
