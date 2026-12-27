import { api } from '@/api/axios'

/** GET and return the response body. */
export const get = (url, params) => api.get(url, { params }).then((r) => r.data)
