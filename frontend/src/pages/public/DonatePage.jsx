import { useState } from 'react'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import SelectField from '@/components/form/SelectField'
import Button from '@/components/ui/Button'
import { METHODS, PURPOSES, asOptions } from '@/features/finance/financeData'
import { cx } from '@/utils/cx'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Donate' }]
const PRESETS = [500, 1000, 5000, 10000]

/** Anyone may donate (RBAC matrix: Donations = C for guests and members). Frontend only: nothing is sent or charged yet. */
export default function DonatePage() {
  const [v, setV] = useState({ amount: '1000', donor: '', email: '', purpose: PURPOSES[0], method: METHODS[1], note: '' })
  const [tried, setTried] = useState(false)
  const [done, setDone] = useState(false)
  const set = (k) => (val) => setV((s) => ({ ...s, [k]: val?.target ? val.target.value : val }))
  const bad = { amount: !(Number(v.amount) > 0), donor: !v.donor.trim() }

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    if (bad.amount || bad.donor) return
    setDone(true)
  }

  return (
    <>
      <SeoHead title="Donate" description="Support language, script and cultural preservation." />
      <PageHeader title="Donate" native="दान" subtitle="Help us keep our language, script and heritage alive." crumbs={crumbs} />
      <Section innerClassName="mx-auto w-full max-w-[640px]">
        {done ? (
          <div role="status" className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-8">
            <h2 className="font-head text-2xl font-bold">Thank you, {v.donor}</h2>
            <p className="text-muted">Online payment is not switched on yet, so nothing was sent or charged. To give now, contact the central office or your nearest branch and quote the purpose "{v.purpose}".</p>
            <Button size="md" variant="outline" className="self-start" onClick={() => setDone(false)}>Back to the form</Button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="flex flex-col gap-5 rounded-3xl border border-line bg-surface p-[clamp(20px,4vw,36px)]">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-semibold">Amount (NPR)</legend>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((n) => (
                  <button key={n} type="button" aria-pressed={Number(v.amount) === n} onClick={() => set('amount')(String(n))}
                    className={cx('min-h-11 rounded-full border px-4 text-sm font-semibold', Number(v.amount) === n ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface')}>{n.toLocaleString('en-IN')}</button>
                ))}
              </div>
              <TextField label="Other amount" type="number" min="1" value={v.amount} onChange={set('amount')} error={tried && bad.amount ? 'Enter an amount above zero' : undefined} />
            </fieldset>
            <TextField label="Your name" value={v.donor} onChange={set('donor')} error={tried && bad.donor ? 'Please enter your name' : undefined} />
            <TextField label="Email (for the receipt)" type="email" value={v.email} onChange={set('email')} />
            <SelectField label="Purpose" value={v.purpose} onChange={set('purpose')} options={asOptions(PURPOSES)} />
            <SelectField label="How will you give?" value={v.method} onChange={set('method')} options={asOptions(METHODS)} />
            <TextAreaField label="Message (optional)" rows={3} value={v.note} onChange={set('note')} />
            <Button type="submit">Donate</Button>
          </form>
        )}
      </Section>
    </>
  )
}
