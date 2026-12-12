export const fieldsOf = (section) => section.fields.filter((f) => f.type !== 'note')
/** Step name = English part of the section title ("शाखा छनोट / Select branch" -> "Select branch"). */
export const stepLabel = (section) => section.title.split('/').pop().trim()

export function displayValue(field, value) {
  if (field.type === 'file') return value?.[0]?.name ?? '—'
  if (field.type === 'checkbox') return value ? 'Yes' : 'No'
  if (field.type === 'select') return field.options.find((o) => o.value === value)?.label ?? '—'
  return value || '—'
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

/** Opens a clean print view of the filled form (independent of the site layout). */
export function printForm(form, values) {
  const photo = values.photo?.[0]
  const body = form.sections.map((s) => `<h2>${esc(s.title)}</h2><table>${fieldsOf(s).filter((f) => f.name !== 'photo').map((f) =>
    `<tr><th>${esc(f.label)}</th><td>${esc(displayValue(f, values[f.name]))}</td></tr>`).join('')}</table>`).join('')
  const w = window.open('', '_blank')
  if (!w) return false
  w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(form.title)}</title><style>
    body{font:14px/1.5 system-ui,sans-serif;margin:24px;color:#111}h1,h3{margin:0;text-align:center}h2{font-size:16px;border-bottom:1px solid #999;margin:18px 0 6px}
    table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:5px 8px;text-align:left;vertical-align:top}th{width:40%;background:#f4f4f4;font-weight:600}
    img{float:right;width:110px;height:140px;object-fit:cover;border:1px solid #999;margin:0 0 8px 12px}.sign{margin-top:40px;display:flex;justify-content:space-between}</style>
    ${photo ? `<img src="${URL.createObjectURL(photo)}" alt="Photo">` : ''}
    <h1>राष्ट्रिय नेवा: भाषा, लिपि तथा सांस्कृतिक संरक्षण संस्था</h1><h3>${esc(form.native)} / ${esc(form.title)}</h3>${body}
    <div class="sign"><span>Applicant signature: ________________</span><span>Branch office seal: ________________</span></div>`)
  w.document.close()
  w.onload = () => w.print()
  return true
}
