// Sample data. Replace with the /members?role=... API.
import { provinces } from '@/features/committee/committeeData'

export const roles = [
  { key: 'organizer', title: 'Organizers', native: 'संयोजक', view: 'grid', blurb: 'Volunteers who organize our programs, branches and campaigns.' },
  { key: 'office-manager', title: 'Office Managers', native: 'कार्यालय व्यवस्थापक', view: 'grid', blurb: 'The staff and volunteers who keep our offices running day to day.' },
  { key: 'advisor', title: 'Advisors', native: 'सल्लाहकार', view: 'grid', blurb: 'Senior guides who support the organization with experience and counsel.' },
  { key: 'executive', title: 'Executive Members', native: 'कार्यकारिणी सदस्य', view: 'grid', blurb: 'Elected members of the executive committees.' },
  { key: 'general', title: 'General Members', native: 'साधारण सदस्य', view: 'table', blurb: 'Our registered members across Nepal and abroad.' },
]
export const roleByKey = Object.fromEntries(roles.map((r) => [r.key, r]))

const branches = ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Butwal', 'Biratnagar', 'Birgunj']
const place = (i) => ({ branch: branches[i % branches.length], province: provinces[i % provinces.length] })

const people = (role, position, n) =>
  Array.from({ length: n }, (_, i) => ({
    id: `${role}-${i}`, name: '[Full name]', photo: null, ...place(i),
    position: `${position} · ${branches[i % branches.length]}`,
  }))

const rows = (prefix, n) =>
  Array.from({ length: n }, (_, i) => ({
    id: `${prefix}-${i}`, name: '[Member name]', memberNo: `${prefix}-${String(i + 1).padStart(4, '0')}`, since: '[Year]', ...place(i),
  }))

export const membersByRole = {
  organizer: people('organizer', 'Organizer', 14),
  'office-manager': people('office-manager', 'Office manager', 6),
  advisor: people('advisor', 'Advisor', 8),
  executive: people('executive', 'Executive member', 18),
  general: rows('GM', 40),
}
