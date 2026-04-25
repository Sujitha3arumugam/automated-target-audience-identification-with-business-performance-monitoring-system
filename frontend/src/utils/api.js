/**
 * api.js – Centralized Axios API client
 * All backend calls go through this module.
 */
import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Request / Response interceptors ─────────────────────────────────────────
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.detail || err.message || 'Unknown error occurred'
    return Promise.reject(new Error(message))
  }
)

// ─── API functions ────────────────────────────────────────────────────────────

export const fetchHealth = () => api.get('/health')

export const fetchDashboard = (params = {}) =>
  api.get('/dashboard', { params })

export const fetchClusters = (params = {}) =>
  api.get('/clusters', { params })

export const fetchForecast = (periods = 6) =>
  api.get('/forecast', { params: { periods } })

export const fetchRFM = (params = {}) =>
  api.get('/rfm', { params })

export const predictSegment = (payload) =>
  api.post('/predict', payload)

export default api
