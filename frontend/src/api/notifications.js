import { api } from '@/api/axios'

export const notificationsApi = {
  list: () => api.get('/me/notifications').then((r) => r.data),               // { data: [...], unread }
  read: (id) => api.post(`/me/notifications/${id}/read`).then((r) => r.data),
  readAll: () => api.post('/me/notifications/read-all').then((r) => r.data),
}
