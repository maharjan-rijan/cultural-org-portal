import { api } from '@/api/axios'
import { get } from '@/api/http'

/** Public (published items only). */
export const contentApi = {
  list: (type, params) => get(`/content/${type}`, params),                      // -> { data, meta }
  show: (type, slug) => get(`/content/${type}/${slug}`).then((r) => r.data),
  aboutStats: () => get('/about/stats').then((r) => r.data),                      // -> { members, districts } counted from the database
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
    if (k === 'images') { (v ?? []).forEach((f) => f instanceof File && fd.append('images[]', f)); return }          // more pictures
    if (k === 'remove_images') { (v ?? []).forEach((id) => fd.append('remove_images[]', id)); return }
    if (v !== undefined && v !== null) fd.append(k, v)
  })
  return fd
}

/** About us pictures (super admin): upload files or pick pictures that are already in the gallery. */
export const aboutImagesApi = {
  publicList: () => get('/about/images').then((r) => r.data),
  list: () => get('/admin/about/images').then((r) => r.data),
  gallery: () => get('/admin/about/gallery-images').then((r) => r.data),
  add: ({ files = [], galleryPaths = [] }) => {
    const fd = new FormData()
    files.forEach((f) => fd.append('images[]', f))
    galleryPaths.forEach((p) => fd.append('gallery_paths[]', p))
    return api.post('/admin/about/images', fd).then((r) => r.data)
  },
  remove: (id) => api.delete(`/admin/about/images/${id}`).then((r) => r.data),
}

/** Privacy policy: public read, admin / super admin write. */
export const privacyApi = {
  get: () => get('/privacy').then((r) => r.data),
  save: (body) => api.put('/admin/privacy', body).then((r) => r.data.data),
}

/** PDF forms on the Downloads page: public list, central secretary uploads and deletes. */
export const downloadsApi = {
  list: (params) => get('/downloads', params).then((r) => r.data),
  adminList: () => get('/admin/downloads').then((r) => r.data),
  upload: ({ title, category, file }) => {
    const fd = new FormData()
    fd.append('title', title); fd.append('category', category); fd.append('file', file)
    return api.post('/admin/downloads', fd).then((r) => r.data)
  },
  remove: (id) => api.delete(`/admin/downloads/${id}`).then((r) => r.data),
}
