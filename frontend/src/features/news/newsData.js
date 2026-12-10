// Sample posts. Replace with the /posts API. `body` = array of paragraphs (later: HTML from the editor).
const body = [
  'This is sample article text. Replace it with the real announcement, report or story from your organization.',
  'Paragraphs are shown with comfortable line length and spacing so long articles remain easy to read on a phone.',
  'You can add quotes, lists and images once the rich-text editor is connected to the API.',
]

const mk = (slug, category, title, excerpt) => ({ slug, category, date: '[DD Month YYYY]', title, excerpt, image: null, body })

export const posts = [
  mk('general-convention', 'Convention', 'General convention announced for this year', 'Delegates from every province and the Kathmandu Valley will gather to review the year and elect new office bearers.'),
  mk('language-classes', 'Language', 'Mother-tongue classes open for new learners', 'Weekend classes for children and adults at several branches.'),
  mk('language-policy-seminar', 'Notice', 'Seminar on language policy implementation', 'Open to members, scholars and local government representatives.'),
  mk('oral-histories', 'Heritage', 'Documenting oral histories from elders', 'Volunteers are invited to help record and archive community stories.'),
  mk('festival-preparation', 'Events', 'Preparations begin for the annual cultural festival', 'Committees are formed and volunteers are welcome to join.'),
  mk('press-statement', 'Press', 'Statement on protecting mother-tongue education', 'The central committee shares its position and requests to the government.'),
  mk('membership-renewal', 'Notice', 'Membership renewal now open', 'Renew online and receive your updated digital member card.'),
  mk('youth-workshop-report', 'Events', 'Youth language and music workshop: a report', 'Highlights and photos from this year\'s workshop.'),
  mk('library-launch', 'Heritage', 'Digital library of books and publications launched', 'Browse and download our books and archives online.'),
]

export const categoryOptions = [{ value: '', label: 'All' }, ...[...new Set(posts.map((p) => p.category))].map((c) => ({ value: c, label: c }))]
