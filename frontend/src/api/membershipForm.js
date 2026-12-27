import { api } from '@/api/axios'
import { useQuery } from '@tanstack/react-query'

/** Public: is the membership form taking applications?  -> { is_open, message, opens_at, closes_at } */
export const membershipFormApi = {
  status: () => api.get('/membership/form-status').then((r) => r.data.data),
  /** Chairperson / super admin. -> { open, opens_at, closes_at, message, custom_message, is_open } */
  get: () => api.get('/admin/membership-form').then((r) => r.data.data),
  save: (body) => api.put('/admin/membership-form', body).then((r) => r.data.data),
}

export const useMembershipFormStatus = () =>
  useQuery({ queryKey: ['membership-form', 'status'], queryFn: membershipFormApi.status, staleTime: 30 * 1000 })
