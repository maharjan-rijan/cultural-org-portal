// Tithi and Nepal Sambat (NS) for any date, worked out in the browser from the positions of the sun and moon
// (no library, no network). Tithi = the moon's lead over the sun in steps of 12 degrees, taken at sunrise in Kathmandu.
// NS months are lunar (amanta): a month runs from one new moon to the next and is named after the sun's sidereal sign
// at its start. The result can differ by one day from the printed patro near a tithi change; the official patro wins.

const rad = (d) => (d * Math.PI) / 180
const norm = (d) => ((d % 360) + 360) % 360
const sin = (d) => Math.sin(rad(d))

/** Sun and moon ecliptic longitude (degrees) at a moment. Low-precision Meeus series: good to about 0.1 degree. */
function longitudes(date) {
  const jd = date.getTime() / 86400000 + 2440587.5
  const T = (jd - 2451545) / 36525
  const M = 357.52911 + 35999.05029 * T
  const sun = 280.46646 + 36000.76983 * T + (1.914602 - 0.004817 * T) * sin(M) + 0.019993 * sin(2 * M) + 0.000289 * sin(3 * M)

  const L = 218.3164477 + 481267.88123421 * T
  const D = 297.8501921 + 445267.1114034 * T
  const Ms = 357.5291092 + 35999.0502909 * T
  const Mp = 134.9633964 + 477198.8675055 * T
  const F = 93.272095 + 483202.0175233 * T
  const E = 1 - 0.002516 * T
  const moon = L
    + 6.288774 * sin(Mp) + 1.274027 * sin(2 * D - Mp) + 0.658314 * sin(2 * D) + 0.213618 * sin(2 * Mp)
    - 0.185116 * E * sin(Ms) - 0.114332 * sin(2 * F) + 0.058793 * sin(2 * D - 2 * Mp) + 0.057066 * E * sin(2 * D - Ms - Mp)
    + 0.053322 * sin(2 * D + Mp) + 0.045758 * E * sin(2 * D - Ms) - 0.040923 * E * sin(Ms - Mp) - 0.03472 * sin(D)
    - 0.030383 * E * sin(Ms + Mp) + 0.015327 * sin(2 * D - 2 * F) - 0.012528 * sin(Mp + 2 * F) + 0.01098 * sin(Mp - 2 * F)
    + 0.010675 * sin(4 * D - Mp) + 0.010034 * sin(3 * Mp) + 0.008548 * sin(4 * D - 2 * Mp) - 0.007888 * E * sin(2 * D + Ms - Mp)
    - 0.006766 * E * sin(2 * D + Ms) - 0.005163 * sin(D - Mp) + 0.004987 * E * sin(D + Ms) + 0.004036 * E * sin(2 * D - Ms + Mp)
    + 0.003994 * sin(2 * D + 2 * Mp)
  return { sun: norm(sun), moon: norm(moon), year: date.getUTCFullYear() + date.getUTCMonth() / 12 }
}

/** Sunrise in Kathmandu is about 05:20 in June and 06:50 in December. Returns the moment of sunrise on a local calendar day. */
function sunrise(y, m, d) {
  const doy = Math.floor((Date.UTC(y, m, d) - Date.UTC(y, 0, 0)) / 86400000)
  const hourNpt = 6.08 - 0.75 * Math.cos((2 * Math.PI * (doy - 172)) / 365)
  return new Date(Date.UTC(y, m, d) + (hourNpt - 5.75) * 3600000)
}

const lahiri = (year) => 23.853 + (year - 2000) * 0.01397                  // sidereal correction, degrees
const elongationAt = (y, m, d) => { const p = longitudes(sunrise(y, m, d)); return norm(p.moon - p.sun) }
const signAt = (y, m, d) => { const p = longitudes(sunrise(y, m, d)); return Math.floor(norm(p.sun - lahiri(p.year)) / 30) } // 0 = Mesha

export const TITHI_NAMES = ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी']
// NS / Nepali lunar month by the sun's sidereal sign (0 = Mesha) at the start of the month. Meena -> Chaitra, Mesha -> Baisakh...
const NS_MONTH = {
  11: { ns: 'Chaulā', np: 'चैत्र' }, 0: { ns: 'Bachhalā', np: 'वैशाख' }, 1: { ns: 'Tachhalā', np: 'जेष्ठ' }, 2: { ns: 'Dillā', np: 'आषाढ' },
  3: { ns: 'Gunlā', np: 'श्रावण' }, 4: { ns: 'Yenlā', np: 'भाद्र' }, 5: { ns: 'Kaulā', np: 'आश्विन' }, 6: { ns: 'Kachhalā', np: 'कार्तिक' },
  7: { ns: 'Thinlā', np: 'मंसिर' }, 8: { ns: 'Pohelā', np: 'पौष' }, 9: { ns: 'Sillā', np: 'माघ' }, 10: { ns: 'Chillā', np: 'फाल्गुन' },
}

const prevDay = (y, m, d) => { const x = new Date(y, m, d - 1); return [x.getFullYear(), x.getMonth(), x.getDate()] }
const nextDay = (y, m, d) => { const x = new Date(y, m, d + 1); return [x.getFullYear(), x.getMonth(), x.getDate()] }

/** First day of the lunar month that contains the date: the first sunrise after the last new moon. */
function monthStart(y, m, d) {
  let cur = [y, m, d]
  for (let i = 0; i < 31; i++) {
    const prev = prevDay(...cur)
    if (elongationAt(...prev) > elongationAt(...cur)) return cur   // the elongation wrapped past 360 -> new moon in between
    cur = prev
  }
  return cur
}

/** First day of the lunar month after the one that starts on `start`. */
function nextMonthStart(start) {
  let cur = new Date(start[0], start[1], start[2] + 26)
  for (let i = 0; i < 8; i++) {
    const a = [cur.getFullYear(), cur.getMonth(), cur.getDate()]
    const n = nextDay(...a)
    if (elongationAt(...a) > elongationAt(...n)) return n
    cur = new Date(...n)
  }
  return start
}

/**
 * Panchang facts for a local calendar day (y, m = 0-11, d).
 * Returns { tithi (1-30), paksha ('shukla'|'krishna'), tithiInPaksha (1-15), tithiName, nsYear, nsMonth, nsMonthNp, adhik, purnima, amavasya }.
 */
export function panchang(y, m, d) {
  const tithi = Math.floor(elongationAt(y, m, d) / 12) + 1                 // 1..30
  const shukla = tithi <= 15
  const inPaksha = shukla ? tithi : tithi - 15
  const tithiName = inPaksha === 15 ? (shukla ? 'पूर्णिमा' : 'औंसी') : TITHI_NAMES[inPaksha - 1]

  const start = monthStart(y, m, d)
  const sign = signAt(...start)
  // A lunar month whose next month starts in the same sign has no sankranti: it is the extra (adhik) month.
  const adhik = signAt(...nextMonthStart(start)) === sign

  // The NS year changes at Kachhalā (Kartik shukla pratipada): Nov 2026 starts NS 1147 (= Gregorian year - 879).
  const g = start[0]
  const nsYear = sign === 6 || start[1] >= 10 ? g - 879 : g - 880
  const info = NS_MONTH[sign]
  return {
    tithi, paksha: shukla ? 'shukla' : 'krishna', tithiInPaksha: inPaksha, tithiName,
    nsYear, nsMonth: adhik ? 'Anlā' : info.ns, nsMonthNp: adhik ? `अधिक ${info.np}` : info.np, adhik,
    purnima: tithi === 15, amavasya: tithi === 30,
  }
}
