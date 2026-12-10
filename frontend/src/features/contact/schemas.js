import { z } from 'zod'
import { emailPattern, nepalMobile } from '@/utils/validators'

export const subjectOptions = [
  { value: 'general', label: 'General inquiry' },
  { value: 'membership', label: 'Membership' },
  { value: 'events', label: 'Events and programs' },
  { value: 'media', label: 'Media and press' },
  { value: 'feedback', label: 'Feedback about the website' },
]

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  email: z.string().trim().min(1, 'Enter your email').refine((v) => emailPattern.test(v), 'Enter a valid email'),
  phone: z.string().trim().refine((v) => v === '' || nepalMobile.test(v), 'Enter a valid Nepal mobile number'),
  subject: z.string().min(1, 'Choose a subject'),
  message: z.string().trim().min(10, 'Write at least 10 characters'),
  website: z.string().max(0).optional(), // honeypot: real users never fill this
})
