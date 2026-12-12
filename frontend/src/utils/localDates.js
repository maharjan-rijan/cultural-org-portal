import NepaliDate from 'nepali-date-converter'
import { nepalSambat } from '@/utils/nepalSambat'

// Dates for the top bar, in English or in Nepali (Devanagari). Nepali is used for both Nepali and Nepal Bhasa.
const DIGITS = '०१२३४५६७८९'
const dev = (n) => String(n).replace(/\d/g, (d) => DIGITS[d])

const BS_MONTHS_NE = ['बैशाख', 'जेठ', 'असार', 'श्रावण', 'भदौ', 'असोज', 'कार्तिक', 'मंसिर', 'पौष', 'माघ', 'फागुन', 'चैत']
const AD_MONTHS_NE = ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर']
const NS_MONTHS_NE = {
  Chaula: 'चौला', Bachhala: 'बछला', Tachhala: 'तछला', Dilla: 'दिल्ला', Gunla: 'गुँला', Yanla: 'यँला',
  Kaula: 'कौला', Kachhala: 'कछला', Thinla: 'थिंला', Pohela: 'पोहेला', Silla: 'सिल्ला', Chilla: 'चिल्ला',
}
const NS_SPECIAL_NE = { Purnima: 'पूर्णिमा', Amavasya: 'औंसी' }
const PAKSHA_NE = { Sukla: 'शुक्ल', Krishna: 'कृष्ण' }

export const isEnglish = (lang) => lang === 'en'

function bs(lang) {
  try {
    const d = new NepaliDate(new Date())
    if (isEnglish(lang)) return `${d.format('DD MMMM YYYY')} BS`
    return `${dev(Number(d.format('DD')))} ${BS_MONTHS_NE[Number(d.format('MM')) - 1]} ${dev(d.format('YYYY'))} वि.सं.`
  } catch {
    return ''
  }
}

function ns(lang) {
  try {
    const n = nepalSambat()
    if (isEnglish(lang)) {
      const month = n.adhik ? `Adhik ${n.month}` : n.month
      return `NS ${n.year} ${month}, ${n.paksha} ${n.day}${n.special ? ` (${n.special})` : ''}`
    }
    const month = `${n.adhik ? 'अधिक ' : ''}${NS_MONTHS_NE[n.month] ?? n.month}`
    return `ने.सं. ${dev(n.year)} ${month}, ${PAKSHA_NE[n.paksha]} ${dev(n.day)}${n.special ? ` (${NS_SPECIAL_NE[n.special]})` : ''}`
  } catch {
    return ''
  }
}

function ad(lang) {
  const now = new Date()
  if (isEnglish(lang)) return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(now)
  return `${dev(now.getDate())} ${AD_MONTHS_NE[now.getMonth()]} ${dev(now.getFullYear())}`
}

/** { label, bs, ns, ad } for 'en' | 'ne' | 'new'. */
export function todayDates(lang) {
  return { label: isEnglish(lang) ? 'Today' : 'आज', bs: bs(lang), ns: ns(lang), ad: ad(lang) }
}
