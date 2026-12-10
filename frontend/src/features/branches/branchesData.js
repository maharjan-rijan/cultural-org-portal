// Sample data. Replace with the /chapters API (province -> district -> branch).
export const provinceOptions = [
  { value: '', label: 'All provinces' },
  ...['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim', 'Overseas'].map((p) => ({ value: p, label: p })),
]

export const branches = [
  { id: 1, name: 'Kathmandu Branch', province: 'Bagmati', district: 'Kathmandu', contact: '[Contact person]', phone: '[Phone]', email: '[email@example.org]' },
  { id: 2, name: 'Lalitpur Branch', province: 'Bagmati', district: 'Lalitpur', contact: '[Contact person]', phone: '[Phone]', email: '[email@example.org]' },
  { id: 3, name: 'Bhaktapur Branch', province: 'Bagmati', district: 'Bhaktapur', contact: '[Contact person]', phone: '[Phone]', email: '[email@example.org]' },
  { id: 4, name: 'Pokhara Branch', province: 'Gandaki', district: 'Kaski', contact: '[Contact person]', phone: '[Phone]', email: '[email@example.org]' },
  { id: 5, name: 'Butwal Branch', province: 'Lumbini', district: 'Rupandehi', contact: '[Contact person]', phone: '[Phone]', email: '[email@example.org]' },
  { id: 6, name: 'Biratnagar Branch', province: 'Koshi', district: 'Morang', contact: '[Contact person]', phone: '[Phone]', email: '[email@example.org]' },
  { id: 7, name: 'Birgunj Branch', province: 'Madhesh', district: 'Parsa', contact: '[Contact person]', phone: '[Phone]', email: '[email@example.org]' },
  { id: 8, name: '[City] Overseas Chapter', province: 'Overseas', district: '[Country]', contact: '[Contact person]', phone: '[Phone]', email: '[email@example.org]' },
]
