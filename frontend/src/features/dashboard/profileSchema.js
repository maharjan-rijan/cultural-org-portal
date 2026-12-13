import { z } from 'zod'
import { nepalMobile } from '@/utils/validators'

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  phone: z.string().trim().refine((v) => nepalMobile.test(v), 'Enter a valid Nepal mobile number'),
  gender: z.string().optional(),
  date_of_birth: z.string().optional().refine((v) => !v || new Date(v) < new Date(), 'Date of birth must be in the past'),
  occupation: z.string().trim().max(100).optional(),
  province: z.string().optional(),
  district: z.string().trim().max(60).optional(),
  municipality: z.string().trim().max(80).optional(),
  ward_no: z.string().optional().refine((v) => !v || !/^\d+$/.test(v) || (Number(v) >= 1 && Number(v) <= 35), 'Ward must be between 1 and 35'),
  address: z.string().trim().max(255).optional(),
})

export const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), 'Include at least one letter and one number'),
    password_confirmation: z.string().min(1, 'Confirm your new password'),
  })
  .refine((d) => d.password === d.password_confirmation, { path: ['password_confirmation'], message: 'Passwords do not match' })
  .refine((d) => d.password !== d.current_password, { path: ['password'], message: 'Choose a different password from the current one' })

export const genderOptions = [
  { value: '', label: 'Prefer not to say' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
]
