import { api } from '@/api/axios'

export const contactApi = {
  send: (payload) => api.post('/contact', payload).then((r) => r.data),
}
