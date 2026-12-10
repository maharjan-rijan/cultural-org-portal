import { api } from '@/api/axios'

export const profileApi = {
  update: (payload) => api.put('/me/profile', payload).then((r) => r.data),
}
