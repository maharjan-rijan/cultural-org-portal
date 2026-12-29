// Placeholder content: replace the [bracketed] items with your organization's real facts.

export const header = {
  title: 'About us',
  native: 'हाम्रो बारेमा',
  subtitle: 'Who we are, what we believe in, and how we work for our language, culture and community.',
  crumbs: [{ label: 'Home', to: '/' }, { label: 'About us' }],
}

export const whoWeAre = {
  eyebrow: 'हाम्रो परिचय · Who we are',
  title: 'A national home for our community',
  paragraphs: [
    'We are a national federation of local community organizations, working to protect and promote our identity, language, literature, art and festivals.',
    'From the center to the ward level, our branches bring people together, represent the community in civic life, and pass our traditions to the next generation.',
  ],
  facts: [
    { key: 'founded', value: '[Year]', label: 'Founded' },            // edit in Dashboard > About us > Who we are
    { key: 'districts', value: '[00]', label: 'Districts reached' },  // counted from the database
    { key: 'members', value: '[0,000]', label: 'Members' },           // counted from the database, executives included
  ],
}

export const direction = [
  {
    icon: 'sun',
    title: 'Our vision',
    native: 'दृष्टि',
    text: 'A confident, united community whose language and culture thrive in a federal, inclusive Nepal.',
  },
  {
    icon: 'heart',
    title: 'Our mission',
    native: 'ध्येय',
    text: 'To strengthen community organizations, preserve our heritage, and give every member a voice and a place.',
  },
  {
    icon: 'book',
    title: 'Our objectives',
    native: 'उद्देश्य',
    list: [
      'Promote mother-tongue education and literature',
      'Protect festivals, art and traditional knowledge',
      'Represent the community in civic and public life',
      'Support social and economic empowerment',
    ],
  },
]

export const structure = {
  levels: [
    { step: '1', title: 'Central Committee', text: 'National leadership elected at the general convention.' },
    { step: '2', title: 'Province and Valley committees', text: 'Coordinate branches across each province and the Kathmandu Valley.' },
    { step: '3', title: 'District branches', text: 'Run programs, membership and events in each district.' },
    { step: '4', title: 'Local and ward units', text: 'The community level where members take part every day.' },
  ],
  wings: [
    { title: "Women's wing", text: 'Leadership and empowerment of women.' },
    { title: 'Youth wing', text: 'Language, music and volunteering for young members.' },
    { title: 'Member organizations', text: 'Local organizations affiliated to the federation.' },
    { title: 'Overseas chapters', text: 'Members and branches living abroad.' },
  ],
}

export const history = [
  { year: '[Year]', title: 'First national convention', text: 'Community organizations gather and the federation is formed.' },
  { year: '[Year]', title: 'Branches spread across districts', text: 'Local units are established from the center to the ward level.' },
  { year: '[Year]', title: 'Women and youth wings launched', text: 'New wings widen participation in our work.' },
  { year: '[Year]', title: 'Federal structure adopted', text: 'Provincial committees formed to match the new state structure.' },
  { year: '[Year]', title: 'Digital platform launched', text: 'Online membership, news and a digital archive open to all.' },
]

export const values = [
  { title: 'Unity', text: 'Many voices, one community.' },
  { title: 'Respect for elders', text: 'We learn from those who carried our culture before us.' },
  { title: 'Inclusion', text: 'Every member, every region, every generation belongs.' },
  { title: 'Transparency', text: 'Open decisions, open accounts, open doors.' },
]

export const cta = {
  title: 'Be part of our story.',
  text: 'Join as a member, volunteer with a branch, or support our programs.',
}
