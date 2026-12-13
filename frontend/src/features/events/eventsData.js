// Sample events for the Events pages (frontend only for now). Replace this list with the /events API later;
// keep the same fields. Dates are AD ('YYYY-MM-DD'); `time` is free text. Edit the [bracketed] parts with real facts.
const para = [
  'This is sample text. Replace it with the program, schedule and what to bring.',
  'Members and friends of the community are welcome. Please arrive a little early.',
]

export const events = [
  { slug: 'annual-cultural-festival', title: 'Annual cultural festival', category: 'Festival', start: '2027-01-16', end: '2027-01-18', time: '[10:00 AM]', venue: '[Venue], Kathmandu', organizer: 'Central Committee',
    summary: 'Three days of music, dance, food and exhibitions celebrating our language and traditions.', paragraphs: para },
  { slug: 'central-committee-meeting', title: 'Central committee meeting', category: 'Meeting', start: '2026-12-20', time: '[11:00 AM]', venue: '[Central office], Kathmandu', organizer: 'Central Committee',
    summary: 'Quarterly meeting of the central committee. Branch chairpersons are invited as observers.', paragraphs: para },
  { slug: 'youth-workshop', title: 'Youth language and music workshop', category: 'Workshop', start: '2026-12-27', time: '[9:00 AM]', venue: '[Branch name]', organizer: 'Youth wing',
    summary: 'A day of mother-tongue reading, singing and instruments for young members.', paragraphs: para },
  { slug: 'language-class-opening', title: 'New language class term opens', category: 'Workshop', start: '2027-01-05', time: '[7:00 AM]', venue: '[Branch name]', organizer: 'Language committee',
    summary: 'Weekend classes for children and adults. Registration is open at every branch.', paragraphs: para },
  { slug: 'general-convention', title: 'General convention', category: 'Convention', start: '2027-02-27', end: '2027-02-28', time: '[10:00 AM]', venue: '[Hall], Kathmandu', organizer: 'Central Committee',
    summary: 'Delegates from every province review the year and elect office bearers.', paragraphs: para },
  { slug: 'oral-history-day', title: 'Oral history recording day', category: 'Heritage', start: '2027-03-06', time: '[10:00 AM]', venue: '[Venue]', organizer: 'Culture committee',
    summary: 'Volunteers record stories from elders for the community archive.', paragraphs: para },
  { slug: 'seminar-language-policy', title: 'Seminar on language policy', category: 'Seminar', start: '2026-11-14', time: '[2:00 PM]', venue: '[Venue], Kathmandu', organizer: 'Central Committee',
    summary: 'Discussion on implementing mother-tongue education in local government.', paragraphs: para },
  { slug: 'heritage-walk', title: 'Heritage walk', category: 'Heritage', start: '2026-10-25', time: '[8:00 AM]', venue: '[Meeting point]', organizer: 'Culture committee',
    summary: 'A guided walk through old neighbourhoods, temples and courtyards.', paragraphs: para },
]

export const eventCategories = ['All', ...new Set(events.map((e) => e.category))]

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const parse = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d) }

const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()) }

/** Adds what the cards and the detail page show: day, month, a date label, and whether it is over. */
export const decorate = (e) => {
  const s = parse(e.start)
  const f = parse(e.end ?? e.start)
  const same = !e.end || e.end === e.start
  return {
    ...e,
    day: String(s.getDate()).padStart(2, '0'),
    month: MONTHS[s.getMonth()].slice(0, 3),
    monthLabel: `${MONTHS[s.getMonth()]} ${s.getFullYear()}`,
    dateLabel: same ? `${s.getDate()} ${MONTHS[s.getMonth()]} ${s.getFullYear()}` : `${s.getDate()} ${MONTHS[s.getMonth()]} - ${f.getDate()} ${MONTHS[f.getMonth()]} ${f.getFullYear()}`,
    meta: [e.venue, e.time].filter(Boolean).join(' · '),
    past: f < today(),
  }
}

export const allEvents = () => events.map(decorate).sort((a, b) => a.start.localeCompare(b.start))
