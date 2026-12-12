import { api } from '@/api/axios'

/** Public: people appointed to a position (organizer | office-manager | advisor | executive), each with their branch. */
export const membersApi = {
  byPosition: (position) => api.get(`/members/positions/${position}`).then((r) => r.data.data),
}
