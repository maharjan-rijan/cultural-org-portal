import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { contactApi } from '@/api/contact'
import { applyServerErrors } from '@/utils/apiErrors'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import SelectField from '@/components/form/SelectField'
import FormAlert from '@/components/form/FormAlert'
import Button from '@/components/ui/Button'
import { contactSchema, subjectOptions } from '@/features/contact/schemas'

export default function ContactForm() {
  const [sent, setSent] = useState(false)
  const { register, control, handleSubmit, setError, reset, formState: { errors } } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', phone: '', subject: 'general', message: '', website: '' },
  })

  const send = useMutation({
    mutationFn: contactApi.send,
    onSuccess: () => { setSent(true); reset() },
    onError: (err) => applyServerErrors(err, setError),
  })

  if (sent) {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-2xl border border-line bg-soft p-6">
        <h2 className="font-head text-2xl font-bold">Thank you!</h2>
        <p className="leading-relaxed text-muted">Your message has been sent. We will reply as soon as we can.</p>
        <Button size="md" variant="outline" className="self-start" onClick={() => setSent(false)}>Send another message</Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit((v) => send.mutate(v))} noValidate className="flex flex-col gap-5">
      <FormAlert message={errors.root?.server?.message} />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Mobile number (optional)" type="tel" inputMode="numeric" placeholder="98XXXXXXXX" error={errors.phone?.message} {...register('phone')} />
        <Controller control={control} name="subject"
          render={({ field }) => <SelectField label="Subject" value={field.value} onChange={field.onChange} options={subjectOptions} />} />
      </div>
      <TextAreaField label="Message" error={errors.message?.message} {...register('message')} />

      {/* Honeypot field: hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input type="text" tabIndex={-1} autoComplete="off" {...register('website')} /></label>
      </div>

      <Button type="submit" disabled={send.isPending} className="w-full sm:w-auto sm:self-start">
        {send.isPending ? 'Sending...' : 'Send message'}
      </Button>
    </form>
  )
}
