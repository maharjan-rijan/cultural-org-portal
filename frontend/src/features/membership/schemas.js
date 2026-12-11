import { z } from 'zod'
import { emailPattern, nepalMobile } from '@/utils/validators'

export const membershipSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  dob: z.string().min(1, 'Choose your date of birth').refine((v) => new Date(v) < new Date(), 'Date of birth must be in the past'),
  phone: z.string().trim().refine((v) => nepalMobile.test(v), 'Enter a valid Nepal mobile number'),
  email: z.string().trim().min(1, 'Enter your email').refine((v) => emailPattern.test(v), 'Enter a valid email'),
  province: z.string().min(1, 'Choose your province'),
  branch: z.string().min(1, 'Choose your branch'), // branch id from GET /branches
  address: z.string().trim().min(5, 'Enter your address'),
  occupation: z.string().trim().max(100).optional(),
  motivation: z.string().trim().max(500, 'Keep it under 500 characters').optional(),
  declaration: z.literal(true, { errorMap: () => ({ message: 'Please confirm the declaration' }) }),
  website: z.string().max(0).optional(), // honeypot
})
