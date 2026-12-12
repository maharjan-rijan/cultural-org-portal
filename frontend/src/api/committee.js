import { api } from '@/api/axios'

/** Public: the central committee, read from the users who hold those roles. -> { groups: [{ key, title, native, members: [{ id, name, position, photo }] }] } */
export const committeeApi = {
  central: () => api.get('/committee/central').then((r) => r.data.data),
  /** level: provincial | district | local  -> [{ id, name, province, district, type, area, phone, email, term, chairperson, secretary }] (chairperson / secretary: { name, photo } or null) */
  units: (level) => api.get(`/committee/${level}`).then((r) => r.data.data),
}
