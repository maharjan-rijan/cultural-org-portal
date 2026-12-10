import { provinces } from '@/features/committee/committeeData'
import { branches } from '@/features/branches/branchesData'

export const provinceChoices = [{ value: '', label: 'Select province' }, ...provinces.map((p) => ({ value: p, label: p })), { value: 'Overseas', label: 'Overseas' }]
export const branchChoices = [{ value: '', label: 'Select branch' }, ...branches.map((b) => ({ value: b.name, label: b.name })), { value: 'unsure', label: 'Not sure / nearest branch' }]

export const steps = [
  { title: 'Fill in the form', text: 'It takes about five minutes.' },
  { title: 'Branch review', text: 'Your chosen branch checks the application.' },
  { title: 'Pay the fee', text: 'Pay at the branch or online once approved.' },
  { title: 'Get your member card', text: 'Receive your member number and digital card.' },
]

export const fees = [
  { label: 'Membership fee', value: '[NPR ___ per year]' },
]
