import axios from 'axios'
import { clearToken, getToken } from '@/utils/authStorage'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1',
  headers: { Accept: 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    // Expired / revoked token: drop it so the app falls back to the signed-out state.
    if (error.response?.status === 401 && getToken()) clearToken()
    return Promise.reject(error)
  },
)
