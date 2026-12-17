import { api } from '@/api/axios'

/** Contact form inbox (dashboard). */
export const messagesApi = {
  list: (params) => api.get('/admin/messages', { params }).then((r) => r.data),
  mark: (id, read) => api.patch(`/admin/messages/${id}`, { read }).then((r) => r.data.data),
  remove: (id) => api.delete(`/admin/messages/${id}`).then((r) => r.data),
}

/** Public: check a membership number. */
export const verifyApi = {
  check: (memberNo) => api.get(`/verify/${encodeURIComponent(memberNo.trim())}`).then((r) => r.data.data),
}

/** Downloads the members CSV (same filters as the list) and saves it through the browser. */
export async function downloadMembersCsv(params) {
  const res = await api.get('/admin/members/export', { params, responseType: 'blob' })
  const url = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = url
  a.download = `members-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
