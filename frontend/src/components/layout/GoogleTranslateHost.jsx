import { useEffect } from 'react'
import { getLang, loadGoogleTranslate } from '@/lib/googleTranslate'

/** Hidden mount point for Google's translator. Render once near the app root. */
export default function GoogleTranslateHost() {
  useEffect(() => {
    document.documentElement.lang = getLang() === 'en' ? 'en' : getLang()
    loadGoogleTranslate()
  }, [])
  return <div id="google_translate_element" className="hidden" translate="no" aria-hidden="true" />
}
