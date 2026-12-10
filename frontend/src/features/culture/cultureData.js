// Sample content. Replace with your community's real culture content (later: /culture API or CMS).
export const topics = [
  { id: 'language', icon: 'book', title: 'Language and literature', native: 'भाषा र साहित्य',
    text: '[Describe the mother tongue, its script, its speakers and the efforts to teach and publish in it.]',
    points: ['[Where the language is spoken]', '[Script and writing tradition]', '[Classes, books and media]'] },
  { id: 'festivals', icon: 'lantern', title: 'Festivals and rituals', native: 'चाडपर्व',
    text: '[Describe the main festivals, their meaning and how the community celebrates them.]',
    points: ['[Major festival and its season]', '[Life-cycle rituals]', '[Community feasts]'] },
  { id: 'arts', icon: 'landmark', title: 'Art, music and dance', native: 'कला, संगीत र नृत्य',
    text: '[Describe traditional instruments, songs, dances and crafts, and who keeps them alive.]',
    points: ['[Traditional instruments]', '[Folk songs and dances]', '[Crafts and architecture]'] },
  { id: 'life', icon: 'calendar', title: 'Dress, food and traditions', native: 'पहिरन र परिकार',
    text: '[Describe traditional clothing, signature dishes and everyday customs.]',
    points: ['[Traditional dress]', '[Signature dishes]', '[Customs and etiquette]'] },
]

export const months = [
  ['Baisakh', 'बैशाख', 'Apr – May'], ['Jestha', 'जेठ', 'May – Jun'], ['Ashadh', 'असार', 'Jun – Jul'], ['Shrawan', 'श्रावण', 'Jul – Aug'],
  ['Bhadra', 'भाद्र', 'Aug – Sep'], ['Ashwin', 'आश्विन', 'Sep – Oct'], ['Kartik', 'कार्तिक', 'Oct – Nov'], ['Mangsir', 'मंसिर', 'Nov – Dec'],
  ['Poush', 'पौष', 'Dec – Jan'], ['Magh', 'माघ', 'Jan – Feb'], ['Falgun', 'फाल्गुन', 'Feb – Mar'], ['Chaitra', 'चैत्र', 'Mar – Apr'],
].map(([month, native, approx]) => ({ month, native, approx, festival: '[Festival / observance]' }))

export const phrases = [
  { en: 'Greetings', native: '[In your language]', roman: '[Pronunciation]' },
  { en: 'Thank you', native: '[In your language]', roman: '[Pronunciation]' },
  { en: 'Welcome', native: '[In your language]', roman: '[Pronunciation]' },
  { en: 'How are you?', native: '[In your language]', roman: '[Pronunciation]' },
  { en: 'What is your name?', native: '[In your language]', roman: '[Pronunciation]' },
  { en: 'Goodbye', native: '[In your language]', roman: '[Pronunciation]' },
]

export const sites = [
  { id: 1, name: '[Heritage site]', place: '[District]', note: '[One line about why it matters]', image: null },
  { id: 2, name: '[Heritage site]', place: '[District]', note: '[One line about why it matters]', image: null },
  { id: 3, name: '[Heritage site]', place: '[District]', note: '[One line about why it matters]', image: null },
]
