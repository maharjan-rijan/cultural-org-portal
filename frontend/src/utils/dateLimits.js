const p2 = (n) => String(n).padStart(2, '0')
const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`

/** Limits for <input type="date">, as YYYY-MM-DD in the person's own time zone. */
export const todayIso = () => iso(new Date())
export const yearsAgoIso = (years) => { const d = new Date(); d.setFullYear(d.getFullYear() - years); return iso(d) }
export const addDaysIso = (value, days) => { const [y, m, d] = String(value).slice(0, 10).split('-').map(Number); return iso(new Date(y, m - 1, d + days)) }
