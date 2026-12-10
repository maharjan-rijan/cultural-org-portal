import { z } from 'zod'
import { nepalMobile } from '@/utils/validators'

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  phone: z.string().trim().refine((v) => nepalMobile.test(v), 'Enter a valid Nepal mobile number'),
  address: z.string().trim().min(5, 'Enter your address'),
  occupation: z.string().trim().max(100).optional(),
})
