// Sample data. Replace each export with an API call (React Query hooks) later.
export const stats = { members: 12480, pendingApplications: 37, upcomingEvents: 6, publishedPosts: 214, revenue: 'NPR 4,86,000', overduePayments: 58 }

export const growth = ['Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush'].map((label, i) => ({ label, value: [120, 168, 142, 210, 188, 236][i] }))
export const byProvince = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim'].map((label, i) => ({ label: label.slice(0, 5), value: [1320, 640, 5210, 1480, 1790, 420, 620][i] }))

const provinces = ['Bagmati', 'Gandaki', 'Lumbini', 'Koshi', 'Madhesh']
export const applications = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1, ref: `APP-${String(1000 + i)}`, name: '[Applicant name]', branch: ['Kathmandu', 'Pokhara', 'Butwal', 'Biratnagar'][i % 4],
  province: provinces[i % 5], date: '[DD Month YYYY]', status: ['pending', 'pending', 'approved', 'pending', 'rejected', 'pending'][i % 6],
}))

export const members = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1, memberNo: `GM-${String(i + 1).padStart(4, '0')}`, name: '[Member name]', branch: ['Kathmandu', 'Lalitpur', 'Pokhara', 'Butwal'][i % 4],
  province: provinces[i % 5], phone: '[Phone]', status: ['active', 'active', 'active', 'expired'][i % 4],
}))

export const posts = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1, title: ['General convention notice', 'Language classes open', 'Annual report released', 'Festival preparations', 'Youth workshop report'][i % 5],
  category: ['Notice', 'Language', 'Reports', 'Events', 'Events'][i % 5], author: '[Editor name]', date: '[DD Month YYYY]',
  status: ['published', 'review', 'draft', 'published', 'review'][i % 5],
}))

export const payments = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1, receipt: `RC-${String(5000 + i)}`, member: '[Member name]', purpose: i % 3 ? 'Annual membership' : 'Donation',
  amount: [500, 1000, 500, 2000][i % 4], method: ['eSewa', 'Khalti', 'Cash', 'Bank'][i % 4], date: '[DD Month YYYY]', status: ['paid', 'paid', 'pending', 'paid'][i % 4],
}))

export const users = [
  { id: 1, name: '[Name]', email: 'admin@example.org', role: 'admin' },
  { id: 2, name: '[Name]', email: 'editor@example.org', role: 'content-editor' },
  { id: 3, name: '[Name]', email: 'reviewer@example.org', role: 'reviewer' },
  { id: 4, name: '[Name]', email: 'membership@example.org', role: 'membership-officer' },
  { id: 5, name: '[Name]', email: 'finance@example.org', role: 'finance-officer' },
  { id: 6, name: '[Name]', email: 'branch@example.org', role: 'chapter-admin' },
]

export const activity = [
  { id: 1, text: '[Name] approved a membership application', time: '10 min ago' },
  { id: 2, text: '[Name] published "Language classes open"', time: '1 hour ago' },
  { id: 3, text: 'Payment RC-5002 received via eSewa', time: '3 hours ago' },
  { id: 4, text: '[Name] added a new branch committee', time: 'Yesterday' },
]

// member area
export const myMembership = {
  memberNo: 'GM-0001', type: 'General member', branch: 'Kathmandu Branch', since: '[Year]', validUntil: '[DD Month YYYY]', status: 'active', daysLeft: 41,
}
export const myPayments = payments.slice(0, 5).map((p) => ({ ...p, member: undefined }))
export const myEvents = [
  { id: 1, title: 'Annual cultural festival', date: '[DD Month YYYY]', place: '[Venue]' },
  { id: 2, title: 'General convention', date: '[DD Month YYYY]', place: '[Venue]' },
  { id: 3, title: 'Youth language workshop', date: '[DD Month YYYY]', place: '[Venue]' },
]
export const notices = ['Membership renewal is open until [date].', 'New downloadable member directory is available.', 'Branch meeting schedule updated.']
