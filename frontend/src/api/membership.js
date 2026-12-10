import { api } from '@/api/axios'

export const membershipApi = {
  // POST /membership/applications -> { reference: 'APP-000123' }
  apply: (payload) => api.post('/membership/applications', payload).then((r) => r.data),
}
