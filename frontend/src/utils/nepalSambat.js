/**
 * Nepal Sambat (Newar lunisolar calendar) date, calculated in the browser. No library needed.
 *
 * How it works (amanta system, as used for the Nepal Sambat calendar):
 *  - A month runs from one new moon to the next.
 *  - The month is named after the zodiac sign the Sun enters during it (a month with no sign entry is an Adhik month).
 *  - The year number goes up when the month Kachhala (Kartik) starts, the day after the Diwali new moon.
 *  - The day is the lunar day (tithi) at sunrise (06:00 Nepal time): Sukla 1-15 (waxing), Krishna 1-15 (waning).
 *
 * The positions use Jean Meeus' "Astronomical Algorithms" formulas (accuracy of a few minutes).
 * Printed panchangas can differ by one day when a tithi ends close to sunrise.
 */

const RAD = Math.PI / 180
const norm360 = (x) => ((x % 360) + 360) % 360
const sinD = (deg) => Math.sin(deg * RAD)

const MONTHS = [
  // index = zodiac sign the Sun enters (0 = Mesha / Aries)
  'Chaula', 'Bachhala', 'Tachhala', 'Dilla', 'Gunla', 'Yanla',
  'Kaula', 'Kachhala', 'Thinla', 'Pohela', 'Silla', 'Chilla',
]
const KACHHALA = 7 // sign index of the month that starts the year

const toJd = (date) => date.getTime() / 86400000 + 2440587.5
const fromJd = (jd) => new Date((jd - 2440587.5) * 86400000)
const centuries = (jd) => (jd + 69 / 86400 - 2451545) / 36525 // +69 s: TT - UT

function sunLongitude(jd) {
  const T = centuries(jd)
  const L0 = 280.46646 + 36000.76983 * T
  const M = 357.52911 + 35999.05029 * T
  const C = (1.914602 - 0.004817 * T) * sinD(M) + 0.019993 * sinD(2 * M) + 0.000289 * sinD(3 * M)
  return norm360(L0 + C - 0.00569) // minus aberration
}

// [D, M, M', F, coefficient (1e-6 degree)]  Meeus table 47.A (longitude)
const MOON_TERMS = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390], [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810], [4, -1, -2, 0, 759], [0, 2, -1, 0, -713], [2, 2, -1, 0, -700],
  [2, 1, -2, 0, 691], [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520], [1, 0, -2, 0, -487],
]

function moonLongitude(jd) {
  const T = centuries(jd)
  const Lp = 218.3164477 + 481267.88123421 * T
  const D = 297.8501921 + 445267.1114034 * T
  const M = 357.5291092 + 35999.0502909 * T
  const Mp = 134.9633964 + 477198.8675055 * T
  const F = 93.272095 + 483202.0175233 * T
  const E = 1 - 0.002516 * T - 0.0000074 * T * T

  let sum = 0
  for (const [d, m, mp, f, c] of MOON_TERMS) {
    const e = Math.abs(m) === 1 ? E : Math.abs(m) === 2 ? E * E : 1
    sum += c * e * sinD(d * D + m * M + mp * Mp + f * F)
  }
  const A1 = 119.75 + 131.849 * T
  const A2 = 53.09 + 479264.29 * T
  sum += 3958 * sinD(A1) + 1962 * sinD(Lp - F) + 318 * sinD(A2)
  return norm360(Lp + sum / 1e6)
}

/** Moon minus Sun, 0..360. 0 = new moon, 180 = full moon. */
const elongation = (jd) => norm360(moonLongitude(jd) - sunLongitude(jd))

/** Lahiri ayanamsa (tropical to sidereal), degrees. */
const ayanamsa = (jd) => 23.85306 + 1.3969 * centuries(jd)
const siderealSign = (jd) => Math.floor(norm360(sunLongitude(jd) - ayanamsa(jd)) / 30)

/** New moon (as Julian day) closest to a guess. */
function newMoonNear(guess) {
  let jd = guess
  for (let i = 0; i < 8; i++) {
    let diff = elongation(jd)
    if (diff > 180) diff -= 360
    jd -= diff / 12.19 // the Moon gains about 12.19 degrees a day on the Sun
    if (Math.abs(diff) < 1e-5) break
  }
  return jd
}

/** The lunar month (new moon to new moon) that contains jd. */
function lunarMonth(jd) {
  const sinceNew = elongation(jd) / 12.19
  let start = newMoonNear(jd - sinceNew)
  if (start > jd) start = newMoonNear(start - 29.53)
  const end = newMoonNear(start + 29.53)

  const a = siderealSign(start + 0.01)
  const b = siderealSign(end - 0.01)
  const adhik = a === b
  const signIndex = adhik ? (b + 1) % 12 : b
  return { start, end, adhik, name: MONTHS[signIndex], isKachhala: signIndex === KACHHALA && !adhik }
}

/** Start (Julian day) of Kachhala in the given Gregorian year. */
function kachhalaStart(year) {
  let jd = newMoonNear(toJd(new Date(Date.UTC(year, 9, 5)))) // early October
  for (let i = 0; i < 4; i++) {
    const m = lunarMonth(jd + 1)
    if (m.isKachhala) return m.start
    jd = m.end
  }
  return jd
}

/** Calendar date in Nepal time -> sunrise (06:00 NPT) as Julian day. */
function sunriseJd(date) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(date).reduce((o, p) => ({ ...o, [p.type]: Number(p.value) }), {})
  return { jd: toJd(new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 0, 15))), year: parts.year }
}

/** Nepal Sambat date for a JS Date. */
export function nepalSambat(date = new Date()) {
  const { jd, year } = sunriseJd(date)
  const month = lunarMonth(jd)
  const tithi = Math.floor(elongation(jd) / 12) + 1 // 1..30
  const waxing = tithi <= 15
  const day = waxing ? tithi : tithi - 15
  const nsYear = jd >= kachhalaStart(year) ? year - 879 : year - 880

  return {
    year: nsYear,
    month: month.name,
    adhik: month.adhik,
    paksha: waxing ? 'Sukla' : 'Krishna',
    day,
    special: tithi === 15 ? 'Purnima' : tithi === 30 ? 'Amavasya' : null,
  }
}

/** e.g. "NS 1147 Kachhala, Krishna 5". Returns '' if anything fails. */
export function todayNs(date = new Date()) {
  try {
    const n = nepalSambat(date)
    const month = n.adhik ? `Adhik ${n.month}` : n.month
    return `NS ${n.year} ${month}, ${n.paksha} ${n.day}${n.special ? ` (${n.special})` : ''}`
  } catch {
    return ''
  }
}

// exported for tests
export const _internals = { newMoonNear, toJd, fromJd, elongation, sunLongitude, moonLongitude }
