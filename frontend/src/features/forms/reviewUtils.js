export const fieldsOf = (section) => section.fields.filter((f) => f.type !== 'note')
/** Step name = English part of the section title ("शाखा छनोट / Select branch" -> "Select branch"). */
export const stepLabel = (section) => section.title.split('/').pop().trim()

export function displayValue(field, value) {
  if (field.type === 'file') return value?.[0]?.name ?? '—'
  if (field.type === 'checkbox') return value ? 'Yes' : 'No'
  // geo fields and the level step have no fixed list: the stored value is the name itself
  if (field.type === 'select' && field.options?.length) return field.options.find((o) => o.value === value)?.label ?? (value || '—')
  return value || '—'
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

/**
 * Opens the application sheet in its own window and starts the print dialog (choose "Save as PDF" to download it).
 * node = the rendered ApplicationSheet element.
 */
export function printSheet(node, title) {
  if (!node) return false
  const w = window.open('', '_blank')
  if (!w) return false
  w.document.write(`<!doctype html><html lang="ne"><head><meta charset="utf-8"><title>${esc(title)}</title>
    <style>html,body{margin:0;background:#fff}@page{size:A4;margin:0}</style></head><body>${node.outerHTML}</body></html>`)
  w.document.close()
  const done = () => { w.focus(); w.print() }
  const fonts = w.document.fonts?.ready ?? Promise.resolve()
  const waits = [fonts, ...[...w.document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r })))]
  Promise.all(waits).then(done)
  return true
}

/** The values of a stored application, in the field names of the form, so the same sheet can be printed again later. */
export function valuesFromApplication(a, kind) {
  const base = { name_en: a.name, email: a.email, mobile: a.phone, ...(a.form_data ?? {}) }
  if (kind === 'executive') return { ...base, position: a.position, committee_level: a.committee_level, department: a.department }
  return { ...base, dob: a.date_of_birth, province: a.province, address_curr: a.address, reason: a.motivation }
}
