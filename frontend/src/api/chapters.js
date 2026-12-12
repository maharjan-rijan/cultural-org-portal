import { api } from '@/api/axios'

/** Public: every branch with contact details, member count, committee and appointed team. */
export const chaptersApi = {
  directory: () => api.get('/branches/directory').then((r) => r.data.data),
}
