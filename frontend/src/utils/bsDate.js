import NepaliDate from 'nepali-date-converter'

/** Today's Bikram Sambat date, e.g. "23 Mangsir 2083". Returns '' if conversion fails. */
export function todayBs() {
  try {
    return new NepaliDate(new Date()).format('DD MMMM YYYY')
  } catch {
    return ''
  }
}

/** Today's AD date, e.g. "9 December 2026". */
export function todayAd(locale = 'en-GB') {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
}
