import { api } from '@/api/axios'

// General member form -> POST /membership/applications (multipart). The application goes to the membership
// officer of the branch the applicant chose. The executive form is still a mock (Phase 5).
const mock = []

/** Form field -> API field. Everything else is sent as form[<name>] and shown to the officer as "all answers". */
const MAIN = { name_en: 'name', email: 'email', mobile: 'phone', dob: 'date_of_birth', province: 'province', branch: 'branch_id', address_curr: 'address', reason: 'motivation' }
/** API error field -> form field, so server messages appear under the right input. */
const BACK = { name: 'name_en', phone: 'mobile', date_of_birth: 'dob', branch_id: 'branch', address: 'address_curr', motivation: 'reason' }

function toFormData(values) {
  const fd = new FormData()
  Object.entries(MAIN).forEach(([from, to]) => { if (values[from]) fd.append(to, values[from]) })
  if (values.photo?.[0]) fd.append('photo', values.photo[0])
  Object.entries(values).forEach(([key, v]) => {
    if (key in MAIN || key === 'photo' || v instanceof FileList || v === '' || v == null) return
    fd.append(`form[${key}]`, typeof v === 'boolean' ? (v ? '1' : '0') : String(v))
  })
  return fd
}

function remapErrors(err) {
  const errors = err?.response?.data?.errors
  if (errors) {
    const next = {}
    Object.entries(errors).forEach(([k, m]) => { next[k.startsWith('form.') ? k.slice(5) : (BACK[k] ?? k)] = m })
    err.response.data.errors = next
  }
  return err
}

export const formsApi = {
  submit: (type, prefix, values) => {
    if (type === 'general') {
      return api.post('/membership/applications', toFormData(values), { timeout: 60000 })
        .then((r) => r.data) // { reference }
        .catch((e) => { throw remapErrors(e) })
    }
    return new Promise((resolve) =>
      setTimeout(() => {
        const reference = `${prefix}-${1000 + mock.length}`
        mock.push({ reference, type, values })
        resolve({ reference })
      }, 700))
  },
}
