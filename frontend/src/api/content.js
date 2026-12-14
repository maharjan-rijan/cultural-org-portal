import { api } from '@/api/axios'

const get = (url, params) => api.get(url, { params }).then((r) => r.data)

/** Public (published items only). */
export const contentApi = {
  list: (type, params) => get(`/content/${type}`, params),                      // -> { data, meta }
  show: (type, slug) => get(`/content/${type}/${slug}`).then((r) => r.data),
  about: () => get('/about').then((r) => r.data),                                // -> { cta: {...}, history: [...] }
}

/** Dashboard: super admin, secretary, branch secretary. */
export const adminContentApi = {
  list: (type, params) => get(`/admin/content/${type}`, params),
  create: (type, form) => api.post(`/admin/content/${type}`, form).then((r) => r.data),
  update: (type, id, form) => {
    form.append('_method', 'PUT')                                               // multipart can only be sent with POST
    return api.post(`/admin/content/${type}/${id}`, form).then((r) => r.data)
  },
  setStatus: (type, id, status) => api.patch(`/admin/content/${type}/${id}/status`, { status }).then((r) => r.data),   // publishers only
  remove: (type, id) => api.delete(`/admin/content/${type}/${id}`).then((r) => r.data),
  saveAbout: (key, content) => api.put(`/admin/about/${key}`, { content }).then((r) => r.data),   // super admin
}

/** Values of the dialog -> multipart body. */
export function contentForm(values) {
  const fd = new FormData()
  Object.entries(values).forEach(([k, v]) => {
    if (k === 'image') { if (v instanceof File) fd.append('image', v); return }
    if (k === 'remove_image') { if (v) fd.append('remove_image', '1'); return }
    if (v !== undefined && v !== null) fd.append(k, v)
  })
  return fd
}
