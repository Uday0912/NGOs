import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me')
}

export const campaignAPI = {
  getAll: (params) => api.get('/campaigns', { params }),
  getById: (id) => api.get(`/campaigns/${id}`),
  create: (data) => api.post('/campaigns', data),
  update: (id, data) => api.put(`/campaigns/${id}`, data),
  delete: (id) => api.delete(`/campaigns/${id}`)
}

export const donationAPI = {
  create: (data) => api.post('/donations', data),
  getMyDonations: () => api.get('/donations/my-donations'),
  getById: (id) => api.get(`/donations/${id}`),
  getTracking: (id) => api.get(`/donations/${id}/tracking`),
  updateNotes: (id, notes) => api.patch(`/donations/${id}/notes`, { donorNotes: notes }),
  delete: (id) => api.delete(`/donations/${id}`)
}

export const ngoAPI = {
  getAll: () => api.get('/ngo'),
  getById: (id) => api.get(`/ngo/${id}`),
  getDashboard: () => api.get('/ngo/dashboard/data'),
  updateFundUsage: (formData) => api.post('/ngo/fund-usage', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getPendingNGOs: () => api.get('/admin/pending-ngos'),
  verifyNGO: (id, data) => api.put(`/admin/verify-ngo/${id}`, data),
  getFraudAlerts: (params) => api.get('/admin/fraud-alerts', { params }),
  updateFraudAlert: (id, data) => api.put(`/admin/fraud-alerts/${id}`, data),
  getUsers: () => api.get('/admin/users')
}

export const reportAPI = {
  getDonorReport: (donationId) => api.get(`/reports/donor/${donationId}`),
  getCampaignAnalytics: (campaignId) => api.get(`/reports/campaign/${campaignId}`),
  generatePDF: (donationId) => api.get(`/reports/pdf/${donationId}`, {
    responseType: 'blob'
  })
}

export default api

