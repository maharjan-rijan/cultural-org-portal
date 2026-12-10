// Google Website Translator helper. Page content is written in English; Google translates it in the browser.
export const LANGS = [
  { code: 'ne', label: 'ने', name: 'नेपाली' },
  { code: 'en', label: 'EN', name: 'English' },
]
const SOURCE = 'en'
const SCRIPT_ID = 'google-translate-script'

/** Current language, read from the cookie Google uses: googtrans=/en/ne */
export function getLang() {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/)
  return m ? decodeURIComponent(m[1]) : SOURCE
}

function writeCookie(value, expires) {
  const host = window.location.hostname
  const base = `googtrans=${value}; path=/; expires=${expires}`
  document.cookie = base
  if (host.includes('.')) document.cookie = `${base}; domain=.${host}` // Google also reads the domain cookie
}

/** Switch the whole page. Sets Google's cookie and reloads so React and the translator start clean. */
export function setLang(code) {
  if (code === getLang()) return
  if (code === SOURCE) writeCookie('', 'Thu, 01 Jan 1970 00:00:00 GMT')
  else writeCookie(`/${SOURCE}/${code}`, 'Fri, 31 Dec 2100 00:00:00 GMT')
  window.location.reload()
}

/** Load Google's script once. Called by <GoogleTranslateHost />. */
export function loadGoogleTranslate() {
  if (document.getElementById(SCRIPT_ID)) return
  window.googleTranslateElementInit = () => {
    // eslint-disable-next-line no-new
    new window.google.translate.TranslateElement(
      { pageLanguage: SOURCE, includedLanguages: LANGS.map((l) => l.code).join(','), autoDisplay: false },
      'google_translate_element',
    )
  }
  const s = document.createElement('script')
  s.id = SCRIPT_ID
  s.async = true
  s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
  document.body.appendChild(s)
}
