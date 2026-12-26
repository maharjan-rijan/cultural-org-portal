// Sample content shaped like the future API responses. Replace with real data or API calls.

export const hero = {
  welcome: 'स्वागत छ · Welcome',
  title: 'Preserving our heritage, strengthening our community.',
  tagline: 'हाम्रो भाषा, हाम्रो संस्कृति, हाम्रो पहिचान',
  text: 'A national home for our language, festivals and traditions. Join the family, follow our programs and help carry our culture to the next generation.',
  notice: { label: 'Notice', text: 'Membership renewal for this year is now open.', to: '/news' },
}

export const quickLinks = [
  { title: 'Membership', text: 'Apply online, upload documents and get your digital member card.', icon: 'userPlus', to: '/membership/apply' },
  { title: 'Events calendar', text: 'Festivals, meetings and conventions in BS and AD dates.', icon: 'calendar', to: '/events' },
  { title: 'Downloads', text: 'Constitution, forms, reports and publications in one place.', icon: 'download', to: '/downloads' },
  { title: 'Support us', text: 'Donate through eSewa or Khalti and help preserve our heritage.', icon: 'heart', to: '/donate' },
]

export const news = [
  { slug: 'general-convention', category: 'Convention', date: '[DD Month]', title: 'General convention announced for this year',
    excerpt: 'Delegates from every province and the Kathmandu Valley will gather to review the year and elect new office bearers.', image: null },
  { slug: 'language-classes', category: 'Language', date: '[DD Month]', title: 'Mother-tongue classes open for new learners',
    excerpt: 'Weekend classes for children and adults at several branches.' },
  { slug: 'language-policy-seminar', category: 'Notice', date: '[DD Month]', title: 'Seminar on language policy implementation',
    excerpt: 'Open to members, scholars and local government representatives.' },
  { slug: 'oral-histories', category: 'Heritage', date: '[DD Month]', title: 'Documenting oral histories from elders',
    excerpt: 'Volunteers are invited to help record and archive community stories.' },
]

export const events = [
  { slug: 'annual-cultural-festival', day: 'DD', month: 'Month', title: 'Annual cultural festival', meta: '[Venue], Kathmandu · [Time] · BS [date]' },
  { slug: 'central-committee-meeting', day: 'DD', month: 'Month', title: 'Central committee meeting', meta: '[Venue] · [Time] · BS [date]' },
  { slug: 'youth-workshop', day: 'DD', month: 'Month', title: 'Youth language and music workshop', meta: '[Branch name] · [Time] · BS [date]' },
]

export const documents = [
  { title: 'Membership application form', href: '#' },
  { title: 'Constitution (Nepali / English)', href: '#' },
  { title: 'Annual report', href: '#' },
  { title: 'Recommendation letter guide', href: '#' },
]

export const chairperson = {
  quote: 'Our language and traditions are a living inheritance. Together we can keep them alive for every child who calls this community home.',
  name: '[Chairperson Name]',
  role: 'Chairperson, Central Committee',
  initials: 'CP',
}

export const about = {
  eyebrow: 'हाम्रो बारेमा · About us',
  title: 'A national federation, rooted in every district',
  text: 'Founded in [year], we bring local community organizations together on one national platform to promote identity, language, literature, art and festivals, and to represent the community in civic life.',
  points: [
    'Branches from the center to the ward level',
    'Women, youth and member-organization wings',
    'Leadership elected at the general convention',
  ],
}

// borderClass strings are written out in full so Tailwind can detect them.
export const pillars = [
  { title: 'Language', native: 'भाषा', icon: 'book', borderClass: 'border-t-primary', to: '/culture/language',
    text: 'Lessons, scripts, literature and mother-tongue education for every age.' },
  { title: 'Festivals', native: 'चाडपर्व', icon: 'lantern', borderClass: 'border-t-accent', to: '/culture/festivals',
    text: 'A guide to our celebrations, rituals, food, music and dance through the year.' },
  { title: 'Heritage', native: 'सम्पदा', icon: 'landmark', borderClass: 'border-t-primary', to: '/archive',
    text: 'Archives, books, crafts and oral histories gathered in one digital library.' },
]

export const leaders = [
  { name: '[Full Name]', position: 'President', photo: null },
  { name: '[Full Name]', position: 'Senior Vice President', photo: null },
  { name: '[Full Name]', position: 'General Secretary', photo: null },
  { name: '[Full Name]', position: 'Treasurer', photo: null },
]

export const gallery = Array.from({ length: 6 }, (_, i) => ({ id: i, src: null, alt: 'Event photo' }))

export const join = {
  title: 'Find your branch. Join your community.',
  text: 'Branches across Nepal and abroad are ready to welcome you. Apply online in a few minutes.',
}
