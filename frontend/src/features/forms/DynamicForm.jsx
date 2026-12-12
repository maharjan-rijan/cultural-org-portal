import { useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import SelectField from '@/components/form/SelectField'
import CheckboxField from '@/components/form/CheckboxField'
import FormAlert from '@/components/form/FormAlert'
import ConfirmDialog from '@/components/dashboard/ConfirmDialog'
import Stepper from '@/components/data/Stepper'
import Button from '@/components/ui/Button'
import { applyServerErrors } from '@/utils/apiErrors'
import { todayAd, todayBs } from '@/utils/bsDate'
import { buildSchema, defaultsFor } from '@/features/forms/buildSchema'
import { formsApi } from '@/features/forms/formsApi'
import { publicApi } from '@/api/admin'
import { displayValue, fieldsOf, printForm, stepLabel } from '@/features/forms/reviewUtils'
import { cx } from '@/utils/cx'

const ageOf = (v) => {
  const d = new Date(v)
  if (!v || Number.isNaN(+d) || d >= new Date()) return ''
  const n = new Date()
  return n.getFullYear() - d.getFullYear() - (n < new Date(n.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0)
}

function FileField({ field, register, watch, error }) {
  const file = watch(field.name)?.[0]
  const preview = useMemo(() => (file?.type?.startsWith('image/') && field.accept.includes('image') ? URL.createObjectURL(file) : null), [file, field.accept])
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={field.name} className="text-sm font-semibold">{field.label}</label>
      <div className="flex items-center gap-4">
        {preview && <img src={preview} alt="Selected photo preview" className="h-20 w-16 rounded-lg border border-line object-cover" />}
        <input id={field.name} type="file" accept={field.accept} aria-invalid={!!error} {...register(field.name)}
          className="min-h-12 w-full rounded-xl border border-line bg-surface p-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:font-semibold" />
      </div>
      {error ? <p role="alert" className="text-[13px] font-semibold text-link">{error}</p> : field.hint && <p className="text-[13px] text-muted">{field.hint}</p>}
    </div>
  )
}

function Review({ form, values }) {
  const photo = values.photo?.[0]
  return (
    <div className="flex flex-col gap-6">
      <p className="text-muted">Check your details. Use Previous to change anything, then Save. / कृपया विवरण जाँच गर्नुहोस्।</p>
      {photo && <img src={URL.createObjectURL(photo)} alt="Your photo" className="h-32 w-24 rounded-lg border border-line object-cover" />}
      {form.sections.map((s) => (
        <section key={s.title}>
          <h3 className="mb-2 border-b border-line pb-1 font-head text-lg font-bold">{s.title}</h3>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {fieldsOf(s).filter((f) => f.name !== 'photo').map((f) => (
              <div key={f.name} className={cx(f.type === 'textarea' && 'sm:col-span-2')}>
                <dt className="text-sm text-muted">{f.label}</dt>
                <dd className="whitespace-pre-line break-words font-semibold">{displayValue(f, values[f.name])}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}

/** Step-by-step form built from formsConfig: one step per section, then Review. */
export default function DynamicForm({ type, form: baseForm, onDone }) {
  // The "branch" select shows the real branches from the server; the chosen value is the branch id.
  const branches = useQuery({ queryKey: ['public-branches'], queryFn: publicApi.branches, staleTime: 10 * 60 * 1000 })
  const form = useMemo(() => {
    const options = [
      { value: '', label: branches.isPending ? 'Loading branches...' : 'Select branch' },
      ...(branches.data ?? []).map((b) => ({ value: String(b.id), label: `${b.name} (${b.district})` })),
    ]
    return { ...baseForm, sections: baseForm.sections.map((s) => ({ ...s, fields: s.fields.map((f) => (f.name === 'branch' ? { ...f, options } : f)) })) }
  }, [baseForm, branches.data, branches.isPending])

  const schema = useMemo(() => buildSchema(form), [form])
  const labels = useMemo(() => [...form.sections.map(stepLabel), 'Review'], [form])
  const last = labels.length - 1 // Review
  const [step, setStep] = useState(0)
  const [pending, setPending] = useState(null)
  const top = useRef(null)
  const moved = useRef(false)
  const { register, control, handleSubmit, watch, trigger, getValues, setError, formState: { errors } } =
    useForm({ resolver: zodResolver(schema), defaultValues: defaultsFor(form) })

  useEffect(() => {
    if (moved.current) top.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    moved.current = true
  }, [step])

  const send = useMutation({
    mutationFn: (values) => formsApi.submit(type, form.prefix, values),
    onSuccess: (data) => onDone({ reference: data.reference, email: pending?.email }),
    onError: (err) => { setPending(null); applyServerErrors(err, setError) },
  })

  const next = async () => {
    if (await trigger(fieldsOf(form.sections[step]).map((f) => f.name))) setStep(step + 1)
  }
  const save = handleSubmit(setPending, (errs) => {
    const i = form.sections.findIndex((s) => fieldsOf(s).some((f) => errs[f.name]))
    if (i >= 0) setStep(i) // go to the first step that still has a problem
  })

  const render = (f) => {
    const wide = f.wide || ['textarea', 'note', 'checkbox'].includes(f.type)
    const err = errors[f.name]?.message
    let el
    if (f.type === 'note') el = <p className="text-sm text-muted">{f.text}</p>
    else if (f.type === 'file') el = <FileField field={f} register={register} watch={watch} error={err} />
    else if (f.type === 'select') el = <Controller control={control} name={f.name} render={({ field }) => <SelectField label={f.label} value={field.value} onChange={field.onChange} options={f.options} />} />
    else if (f.type === 'textarea') el = <TextAreaField label={f.label} rows={3} error={err} {...register(f.name)} />
    else if (f.type === 'checkbox') el = <CheckboxField error={err} {...register(f.name)}>{f.label}</CheckboxField>
    else el = <TextField label={f.label} type={f.type} inputMode={f.type === 'number' ? 'numeric' : undefined} min={f.name === 'ward' ? 1 : undefined} max={f.name === 'ward' ? 35 : undefined}
      hint={f.age && ageOf(watch(f.name)) !== '' ? `उमेर / Age: ${ageOf(watch(f.name))}` : undefined} error={err} {...register(f.name)} />
    return <div key={f.name} className={cx(wide && 'sm:col-span-2')}>{el}</div>
  }

  const nav = 'flex flex-wrap gap-3 border-t border-line pt-6'
  const prev = <Button size="md" variant="outline" onClick={() => setStep(step - 1)}>Previous</Button>

  return (
    <form ref={top} onSubmit={(e) => { e.preventDefault(); if (step === last) save(); else next() }} noValidate className="flex scroll-mt-6 flex-col gap-6">
      <FormAlert message={errors.root?.server?.message} />
      <Stepper labels={labels} current={step} onSelect={setStep} />
      <p translate="no" className="rounded-xl bg-soft px-4 py-3 text-sm">Date / मिति: <strong>{todayBs()} BS</strong> · {todayAd()} — the application number is given when you save.</p>

      {/* All steps stay mounted (hidden) so values and uploaded files are kept while moving around. */}
      {form.sections.map((s, i) => (
        <fieldset key={s.title} className={cx('flex-col gap-5', i === step ? 'flex' : 'hidden')}>
          <legend className="mb-1 w-full border-b border-line pb-2 font-head text-xl font-bold">{s.title}</legend>
          {s.note && <p className="whitespace-pre-line leading-relaxed text-muted">{s.note}</p>}
          <div className="grid gap-5 sm:grid-cols-2">{s.fields.map(render)}</div>
        </fieldset>
      ))}
      {step === last && <Review form={form} values={getValues()} />}

      <p className="text-sm text-muted">महत्त्वपूर्ण: प्रमाणीकरणका लागि नजिकैको शाखा कार्यालयमा सम्पर्क गर्नुहोस्। / Please visit your nearest branch office for verification.</p>

      <div className={nav}>
        {step > 0 && prev}
        {step < last - 1 && <Button size="md" onClick={next}>Next</Button>}
        {step === last - 1 && <Button size="md" onClick={next}>Review</Button>}
        {step === last && (
          <>
            <Button size="md" variant="outline" onClick={() => printForm(form, getValues())}>Print</Button>
            <Button size="md" disabled={send.isPending} onClick={save}>{send.isPending ? 'Saving...' : 'Save'}</Button>
          </>
        )}
      </div>

      <ConfirmDialog open={!!pending} title="Save this application?" confirmLabel={send.isPending ? 'Saving...' : 'Save'}
        text="Your application will be submitted and you cannot edit it afterwards. You can print it first."
        onConfirm={() => send.mutate(pending)} onClose={() => !send.isPending && setPending(null)} />
    </form>
  )
}
