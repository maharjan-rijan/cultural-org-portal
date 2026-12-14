import { api } from '@/api/axios'

/** Office roles confirm a code sent to their email once per sign-in. */
export const twoFactorApi = {
  status: () => api.get('/auth/two-factor').then((r) => r.data),           // { required, passed, email }
  send: () => api.post('/auth/two-factor/send').then((r) => r.data),       // { message }
  verify: (code) => api.post('/auth/two-factor/verify', { code }).then((r) => r.data),
}
