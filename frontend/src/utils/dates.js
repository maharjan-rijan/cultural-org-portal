// One place for the date formats used in the screens (English, day-month-year).
const LOCALE = 'en-GB'

const parse = (iso) => (iso ? new Date(iso) : null)

/** "20/12/2026" (empty text when there is no date). Used in table columns. */
export const shortDate = (iso) => (iso ? parse(iso).toLocaleDateString(LOCALE) : '')

/** "20 Dec 2026, 11:00 am". `empty` is what to show when there is no date (null hides a detail row, '-' fills a table cell). */
export const dateTime = (iso, empty = null) => (iso ? parse(iso).toLocaleString(LOCALE, { dateStyle: 'medium', timeStyle: 'short' }) : empty)

/** A plain date such as a birth date ("2000-04-12") -> "12 Apr 2000". Read as a local date, so the day never shifts. */
export const cardDate = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString(LOCALE, { day: '2-digit', month: 'short', year: 'numeric' }) : '-')
