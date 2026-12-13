import { api } from '@/api/axios'

const get = (url, params) => api.get(url, { params }).then((r) => r.data)

export const adminApi = {
  summary: () => get('/admin/summary').then((r) => r.data),

  applications: (params) => get('/admin/applications', params),                                   // -> { data, meta }
  scheduleInterview: (id, payload) => api.post(`/admin/applications/${id}/interview`, payload).then((r) => r.data), // { interview_at, venue, note? }
  decideApplication: (id, payload) => api.post(`/admin/applications/${id}/decision`, payload).then((r) => r.data),

  members: (params) => get('/admin/members', params),
  renewMember: (id) => api.post(`/admin/members/${id}/renew`).then((r) => r.data),
  setMemberStatus: (id, status) => api.patch(`/admin/members/${id}/status`, { status }).then((r) => r.data),

  positions: (params) => get('/admin/positions', params),
  appoint: (payload) => api.post('/admin/positions', payload).then((r) => r.data),                // admin
  endPosition: (id) => api.delete(`/admin/positions/${id}`).then((r) => r.data),                  // admin
  positionRequests: (params) => get('/admin/position-requests', params),
  nominate: (payload) => api.post('/admin/position-requests', payload).then((r) => r.data),       // branch admin
  decidePositionRequest: (id, payload) => api.post(`/admin/position-requests/${id}/decision`, payload).then((r) => r.data),
  memberOptions: (q) => get('/admin/member-options', { q }).then((r) => r.data),

  // Executive member applications: the secretary of the central committee decides.
  executiveApplications: (params) => get('/admin/executive-applications', params),                // -> { data, meta }
  scheduleExecutiveInterview: (id, payload) => api.post(`/admin/executive-applications/${id}/interview`, payload).then((r) => r.data),
  decideExecutiveApplication: (id, payload) => api.post(`/admin/executive-applications/${id}/decision`, payload).then((r) => r.data),

  branches: () => get('/admin/branches').then((r) => r.data),
  updateBranch: (id, payload) => api.put(`/admin/branches/${id}`, payload).then((r) => r.data),
}

/** Public: the branch list for the application form. */
export const publicApi = { branches: () => get('/branches').then((r) => r.data) }

/** Laravel error -> one readable sentence. */
export const errorText = (e) => {
  const res = e?.response
  if (res?.status === 422 && res.data?.errors) return Object.values(res.data.errors)[0][0]
  return res?.data?.message || 'Something went wrong. Please try again.'
}
