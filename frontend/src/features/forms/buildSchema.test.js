import { expect, test } from 'vitest'
import { forms } from '@/features/forms/formsConfig'
import { buildSchema, defaultsFor } from '@/features/forms/buildSchema'

const img = [{ size: 1000, type: 'image/png' }]
test('empty forms fail, filled general form passes', () => {
  const g = forms.general, s = buildSchema(g)
  expect(s.safeParse(defaultsFor(g)).success).toBe(false)
  const ok = { ...defaultsFor(g), branch: 'Kathmandu Branch', photo: img, name_np: 'क', name_en: 'A', dob: '1990-01-01', gender: 'male', parent: 'P', id_no: '1', nationality: 'Nepali',
    mobile: '9841234567', email: 'a@b.co', province: 'Bagmati', district: 'K', municipality: 'K', ward: '5', address_perm: 'x', address_curr: 'x', interest: 'i', reason: 'r', agree: true, signature: 'A' }
  expect(s.safeParse(ok).success).toBe(true)
  expect(s.safeParse({ ...ok, ward: '40', photo: [{ size: 9e6, type: 'image/png' }] }).error.issues.length).toBe(2)
})
test('kyc needs one ID document', () => {
  const k = forms.kyc, s = buildSchema(k)
  const r = s.safeParse({ ...defaultsFor(k), photo: img })
  expect(r.error.issues.some((i) => i.path[0] === 'doc_citizenship')).toBe(true)
})
