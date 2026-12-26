// Built-in demo pictures for the home page (drawn here, so no files or downloads are needed).
// They show until real photos are uploaded in the dashboard (Gallery, About us, News).

const PALETTES = [
  { sky: '#fdebd0', hill: '#e59866', hill2: '#ca6f1e', ink: '#7e2f12', sun: '#f4d03f' },
  { sky: '#d6eaf8', hill: '#5dade2', hill2: '#2874a6', ink: '#154360', sun: '#fdfefe' },
  { sky: '#d5f5e3', hill: '#58d68d', hill2: '#1e8449', ink: '#145a32', sun: '#f9e79f' },
  { sky: '#e8daef', hill: '#af7ac5', hill2: '#7d3c98', ink: '#4a235a', sun: '#fcf3cf' },
  { sky: '#fadbd8', hill: '#ec7063', hill2: '#c0392b', ink: '#641e16', sun: '#fef9e7' },
  { sky: '#d1f2eb', hill: '#48c9b0', hill2: '#117a65', ink: '#0b5345', sun: '#fdfefe' },
]

// Foreground drawings, in a 400 x 300 box. `c` is the palette.
const SCENES = {
  festival: (c) => `<g fill="${c.ink}"><path d="M120 250V150l80-50 80 50v100z"/><path d="M100 150l100-62 100 62z" fill="${c.hill2}"/></g>
    <rect x="180" y="190" width="40" height="60" fill="${c.sky}"/>
    ${[60, 110, 290, 340].map((x, i) => `<g><path d="M${x} 20v${40 + i * 6}" stroke="${c.ink}" stroke-width="2"/><ellipse cx="${x}" cy="${78 + i * 6}" rx="14" ry="18" fill="#e74c3c"/><rect x="${x - 6}" y="${94 + i * 6}" width="12" height="5" fill="${c.ink}"/></g>`).join('')}`,
  language: (c) => `<g><path d="M70 250V120q70-30 130 10 60-40 130-10v130q-70-30-130 10-60-40-130-10z" fill="#fff" stroke="${c.ink}" stroke-width="5"/><path d="M200 130v130" stroke="${c.ink}" stroke-width="4"/>
    ${[150, 170, 190].map((y) => `<path d="M90 ${y - 10}h90M220 ${y - 10}h90" stroke="${c.hill2}" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`,
  music: (c) => `<g><ellipse cx="200" cy="170" rx="95" ry="70" fill="${c.hill2}" stroke="${c.ink}" stroke-width="6"/>
    <ellipse cx="200" cy="170" rx="70" ry="48" fill="#f5deb3"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${135 + i * 32} 125l${i % 2 ? 24 : -4} 90" stroke="${c.ink}" stroke-width="4"/>`).join('')}
    <path d="M300 80l8-40 30 8" stroke="${c.ink}" stroke-width="6" fill="none"/><circle cx="296" cy="84" r="12" fill="${c.ink}"/></g>`,
  people: (c) => `<g fill="${c.ink}">${[110, 200, 290].map((x, i) => `<circle cx="${x}" cy="${130 - (i === 1 ? 14 : 0)}" r="${i === 1 ? 30 : 26}" fill="#e0ac69"/><path d="M${x - 44} 260q0-80 44-80t44 80z" fill="${[c.hill2, c.ink, c.hill][i]}"/>`).join('')}</g>`,
  heritage: (c) => `<g fill="${c.ink}"><path d="M60 260h280v-14H60z"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${90 + i * 55} 246V150h14v96z"/>`).join('')}
    <path d="M70 150h260l-130-70z" fill="${c.hill2}"/><path d="M180 80h40v-16h-40z"/><path d="M200 64V40" stroke="${c.ink}" stroke-width="4"/></g>`,
  logo: (c) => `<g><circle cx="200" cy="150" r="80" fill="${c.hill2}" opacity=".18"/><circle cx="200" cy="150" r="52" fill="${c.sun}" stroke="${c.ink}" stroke-width="6"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M200 150L${200 + 82 * Math.cos((i * Math.PI) / 6)} ${150 + 82 * Math.sin((i * Math.PI) / 6)}" stroke="${c.ink}" stroke-width="3"/>`).join('')}</g>`,
}

/** A picture as a data: URL. kind: festival | language | music | people | heritage | logo, seed: picks the colours. */
export function demoPicture(kind = 'festival', seed = 0) {
  const c = PALETTES[Math.abs(seed) % PALETTES.length]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="300" fill="${c.sky}"/><circle cx="320" cy="70" r="34" fill="${c.sun}"/>
    <path d="M0 300V200l70-60 70 50 80-80 90 90 90-40v140z" fill="${c.hill}"/><path d="M0 300V250l100-40 110 36 110-30 80 20v64z" fill="${c.hill2}" opacity=".85"/>
    ${(SCENES[kind] ?? SCENES.festival)(c)}</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const demoHeroSlides = [
  { id: 'd1', src: demoPicture('festival', 0), alt: 'Annual cultural festival', caption: 'Annual cultural festival' },
  { id: 'd2', src: demoPicture('language', 1), alt: 'Children learning the mother tongue', caption: 'Mother-tongue classes' },
  { id: 'd3', src: demoPicture('music', 4), alt: 'Traditional music performance', caption: 'Music and dance' },
  { id: 'd4', src: demoPicture('people', 2), alt: 'General convention of delegates', caption: 'General convention' },
]

export const demoGallery = ['festival', 'language', 'music', 'people', 'heritage', 'festival'].map((k, i) => ({ id: `dg${i}`, src: demoPicture(k, i + 2), alt: 'Event photo' }))
export const demoNews = [demoPicture('people', 3), demoPicture('language', 5), demoPicture('heritage', 1), demoPicture('music', 0)]
export const demoPillars = { Language: demoPicture('language', 1), Festivals: demoPicture('festival', 4), Heritage: demoPicture('heritage', 0) }
export const demoAbout = demoPicture('heritage', 3)
