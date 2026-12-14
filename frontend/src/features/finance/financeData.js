// Sample records for the Membership fees and Donations screens. Frontend only for now: the screens keep
// these rows in memory, so a refresh brings the sample back. Replace with the API later (same field names).
export const FEE_STATUSES = ['paid', 'due', 'waived']
export const METHODS = ['Cash', 'Bank deposit', 'eSewa', 'Khalti', 'Cheque']
export const PURPOSES = ['General fund', 'Language and script classes', 'Festival', 'Heritage preservation', 'Scholarship']
export const YEARS = ['2027', '2026', '2025']

const opts = (list) => list.map((v) => ({ value: v, label: v }))
export const asOptions = opts

export const sampleFees = [
  { id: 1, receipt: 'MF-0001', member: 'Sunita Shrestha', member_no: 'M-0001', branch: 'Kathmandu Branch', year: '2026', amount: 500, method: 'Cash', status: 'paid', date: '2026-01-12' },
  { id: 2, receipt: 'MF-0002', member: 'Ramesh Maharjan', member_no: 'M-0002', branch: 'Kathmandu Branch', year: '2026', amount: 500, method: 'eSewa', status: 'paid', date: '2026-01-20' },
  { id: 3, receipt: '', member: 'Anita Tuladhar', member_no: 'M-0003', branch: 'Kathmandu Branch', year: '2026', amount: 500, method: '', status: 'due', date: '' },
  { id: 4, receipt: 'MF-0004', member: 'Binod Joshi', member_no: 'M-0004', branch: 'Lalitpur Branch', year: '2026', amount: 500, method: 'Bank deposit', status: 'paid', date: '2026-02-03' },
  { id: 5, receipt: '', member: 'Kamala Bajracharya', member_no: 'M-0005', branch: 'Lalitpur Branch', year: '2026', amount: 500, method: '', status: 'due', date: '' },
  { id: 6, receipt: 'MF-0006', member: 'Prakash Dangol', member_no: 'M-0006', branch: 'Bhaktapur Branch', year: '2026', amount: 500, method: 'Khalti', status: 'paid', date: '2026-02-14' },
  { id: 7, receipt: 'MF-0007', member: 'Sabina Amatya', member_no: 'M-0007', branch: 'Bhaktapur Branch', year: '2026', amount: 0, method: '', status: 'waived', date: '2026-02-20' },
  { id: 8, receipt: 'MF-0008', member: 'Dipesh Kansakar', member_no: 'M-0008', branch: 'Pokhara Branch', year: '2025', amount: 500, method: 'Cash', status: 'paid', date: '2025-03-01' },
  { id: 9, receipt: '', member: 'Rita Pradhan', member_no: 'M-0009', branch: 'Pokhara Branch', year: '2026', amount: 500, method: '', status: 'due', date: '' },
  { id: 10, receipt: 'MF-0010', member: 'Suman Shakya', member_no: 'M-0010', branch: 'Kathmandu Branch', year: '2025', amount: 500, method: 'Cheque', status: 'paid', date: '2025-01-30' },
]

export const sampleDonations = [
  { id: 1, receipt: 'DN-0001', donor: 'Narayan Shrestha', branch: 'Kathmandu Branch', purpose: 'Festival', amount: 5000, method: 'Bank deposit', status: 'received', date: '2026-10-02', note: '' },
  { id: 2, receipt: 'DN-0002', donor: 'Anonymous', branch: 'Kathmandu Branch', purpose: 'General fund', amount: 1000, method: 'eSewa', status: 'received', date: '2026-10-09', note: '' },
  { id: 3, receipt: 'DN-0003', donor: 'Maya Devi Tamrakar', branch: 'Lalitpur Branch', purpose: 'Language and script classes', amount: 10000, method: 'Cash', status: 'received', date: '2026-10-21', note: 'For the new class term' },
  { id: 4, receipt: 'DN-0004', donor: 'Himal Traders', branch: 'Bhaktapur Branch', purpose: 'Heritage preservation', amount: 25000, method: 'Cheque', status: 'pending', date: '2026-11-05', note: 'Cheque not yet cleared' },
  { id: 5, receipt: 'DN-0005', donor: 'Kiran Maharjan', branch: 'Pokhara Branch', purpose: 'Scholarship', amount: 3000, method: 'Khalti', status: 'received', date: '2026-11-18', note: '' },
]

export const npr = (n) => `NPR ${Number(n || 0).toLocaleString('en-IN')}`
