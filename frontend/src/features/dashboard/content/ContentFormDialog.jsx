import { useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import SelectField from '@/components/form/SelectField'
import Button from '@/components/ui/Button'

const blank = (fields) => Object.fromEntries(fields.map((f) => [f.name, f.type === 'select' ? f.options[0].value : '']))

/** Add or edit one item. Mount with key={item?.id ?? 'new'} so it starts fresh each time. onSave(values). */
export default function ContentFormDialog({ open, title, fields, item, onSave, onClose }) {
  const [values, setValues] = useState(() => ({ ...blank(fields), ...(item ?? {}) }))
  const [tried, setTried] = useState(false)
  const set = (name, v) => setValues((s) => ({ ...s, [name]: v }))
  const missing = (f) => f.required && !String(values[f.name] ?? '').trim()

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    if (fields.some(missing)) return
    onSave(values)
  }

  const field = (f) => {
    const error = tried && missing(f) ? 'This field is required' : undefined
    if (f.type === 'select') return <SelectField key={f.name} label={f.label} value={values[f.name]} options={f.options} onChange={(v) => set(f.name, v)} error={error} />
    if (f.type === 'textarea') return <TextAreaField key={f.name} label={f.label} rows={f.rows ?? 3} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} error={error} />
    if (f.type === 'image') {
      return (
        <div key={f.name} className="flex flex-col gap-1.5">
          <label htmlFor={`f-${f.name}`} className="text-sm font-semibold">{f.label}</label>
          <div className="flex items-center gap-4">
            {values[f.name] && <img src={values[f.name]} alt="" className="h-16 w-24 rounded-lg border border-line object-cover" />}
            <input id={`f-${f.name}`} type="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => { const file = e.target.files?.[0]; if (file) set(f.name, URL.createObjectURL(file)) }}
              className="min-h-12 w-full rounded-xl border border-line bg-surface p-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:font-semibold" />
          </div>
        </div>
      )
    }
    return <TextField key={f.name} label={f.label} type={f.type ?? 'text'} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} error={error} />
  }

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel as="form" onSubmit={submit} noValidate className="flex max-h-[90vh] w-full max-w-[560px] flex-col gap-4 overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <DialogTitle className="font-head text-xl font-bold">{title}</DialogTitle>
          {fields.map(field)}
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="md">Save</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
