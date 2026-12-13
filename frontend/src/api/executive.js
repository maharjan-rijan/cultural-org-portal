import { api } from '@/api/axios'

/** A member's own executive member application (the secretary of the central committee decides). */
export const executiveApi = {
  mine: () => api.get('/me/executive-application').then((r) => r.data.data), // latest application or null
}
