import { api } from '@/api/axios'

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data), // { identifier, password } -> { token, user }
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/me').then((r) => r.data),
}
