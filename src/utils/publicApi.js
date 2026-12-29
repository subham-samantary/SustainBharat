const API_BASE = import.meta.env.VITE_API_URL || ''

async function request(path, options = {}) {
  const token = localStorage.getItem('sustainability360AdminToken')
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await response.json() : null

  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status}).`)
  }

  return data
}

export const publicApi = {
  dashboard: () => request('/api/public/dashboard'),
  submitComplaint: formData => request('/api/public/complaints', { method: 'POST', body: formData }),
  trackComplaint: complaintId => request(`/api/public/complaints/${encodeURIComponent(complaintId)}`),
  adminComplaints: () => request('/api/admin/complaints'),
  updateComplaint: (id, payload) => request(`/api/admin/complaints/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  }),
  uploadResolution: (id, formData) => request(`/api/admin/complaints/${encodeURIComponent(id)}/resolution`, {
    method: 'POST',
    body: formData,
  }),
}

export const authApi = {
  login: (email, password) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
}
