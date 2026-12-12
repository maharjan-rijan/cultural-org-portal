import { z } from 'zod'
import { emailPattern, nepalMobile } from '@/utils/validators'

const MAX_MB = 5
const fields = (form) => form.sections.flatMap((s) => s.fields).filter((x) => x.type !== 'note')

function rule(f) {
  if (f.type === 'checkbox') return f.required ? z.literal(true, { error: 'Please confirm to continue' }) : z.boolean().optional()
  if (f.type === 'file') {
    return z.any().superRefine((files, ctx) => {
      const file = files?.[0]
      const bad = (message) => ctx.addIssue({ code: 'custom', message })
      if (!file) return f.required && bad('Please upload a file')
      if (file.size > MAX_MB * 1024 * 1024) bad(`File must be smaller than ${MAX_MB} MB`)
      if (!/^(image\/|application\/pdf)/.test(file.type)) bad('Use a JPG, PNG, WebP or PDF file')
    })
  }
  return z.string().trim().superRefine((v, ctx) => {
    const bad = (message) => ctx.addIssue({ code: 'custom', message })
    if (!v) return f.required && bad('This field is required')
    if (f.type === 'email' && !emailPattern.test(v)) bad('Enter a valid email')
    if (f.type === 'tel' && !nepalMobile.test(v)) bad('Enter a valid Nepal mobile number')
    if (f.age && new Date(v) >= new Date()) bad('Date of birth must be in the past')
    if (f.name === 'ward' && !(Number(v) >= 1 && Number(v) <= 35)) bad('Ward must be between 1 and 35')
  })
}

export function buildSchema(form) {
  const schema = z.object(Object.fromEntries(fields(form).map((f) => [f.name, rule(f)])))
  if (!form.oneOf) return schema
  // `when` makes this run even while other fields still have errors
  return schema.refine((v) => form.oneOf.some((k) => v[k]?.length), {
    path: [form.oneOf[0]], message: 'Upload citizenship, national ID or passport', when: () => true,
  })
}

export const defaultsFor = (form) => Object.fromEntries(fields(form).map((f) => [f.name, f.type === 'checkbox' ? false : f.type === 'file' ? undefined : '']))
