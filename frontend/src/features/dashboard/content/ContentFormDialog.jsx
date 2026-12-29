import { useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import SelectField from '@/components/form/SelectField'
import Button from '@/components/ui/Button'
import { todayIso } from '@/utils/dateLimits'

const blank = (fields) => Object.fromEntries(fields.map((f) => [f.name, f.type === 'select' ? f.options[0].value : f.type === 'images' ? [] : '']))

/**
 * Add or edit one item. Mount with key={item?.id ?? 'new'} so it starts fresh each time.
 * onSave(values): values.image is a File only when a new picture was chosen; values.remove_image is true when the picture was cleared.
 * busy / error come from the save request.
 */
export default function ContentFormDialog({ open, title, fields, item, onSave, onClose, busy = false, error = '' }) {
  const [values, setValues] = useState(() => ({ ...blank(fields), ...(item ?? {}), image: undefined, images: [], remove_images: [] }))
  const [saved, setSaved] = useState(item?.images ?? []) // pictures already on the item
  const [preview, setPreview] = useState(item?.image ?? null) // saved picture or the newly chosen file
  const [tried, setTried] = useState(false)
  const set = (name, v) => setValues((s) => ({ ...s, [name]: v }))
  const missing = (f) => f.required && !String(values[f.name] ?? '').trim()
  // News, notices and events: past dates cannot be picked (an old post keeps its own date when only its text is edited).
  const minFor = (f) => {
    if (!f.minToday) return undefined
    const old = String(item?.[f.name] ?? '').slice(0, 10)
    return old && old < todayIso() ? old : todayIso()
  }
  const tooEarly = (f) => !!f.minToday && !!values[f.name] && String(values[f.name]) < minFor(f)

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    if (fields.some(missing) || fields.some(tooEarly)) return
    // Only the form's own fields (an edited item also carries id, slug, branch...).
    onSave({ ...Object.fromEntries(fields.map((f) => [f.name, values[f.name]])), remove_image: values.remove_image, remove_images: values.remove_images })
  }

  const field = (f) => {
    const error = tried && missing(f) ? 'This field is required' : tooEarly(f) ? 'Past dates are not allowed. Choose today or a later date.' : undefined
    if (f.type === 'select') return <SelectField key={f.name} label={f.label} value={values[f.name]} options={f.options} onChange={(v) => set(f.name, v)} error={error} />
    if (f.type === 'textarea') return <TextAreaField key={f.name} label={f.label} rows={f.rows ?? 3} rich={f.rich} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} error={error} />
    if (f.type === 'image') {
      return (
        <div key={f.name} className="flex flex-col gap-1.5">
          <label htmlFor={`f-${f.name}`} className="text-sm font-semibold">{f.label}</label>
          <div className="flex items-center gap-4">
            {preview && <img src={preview} alt="" className="h-16 w-24 rounded-lg border border-line object-cover" />}
            <input id={`f-${f.name}`} type="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setPreview(URL.createObjectURL(file))
                setValues((s) => ({ ...s, image: file, remove_image: false }))
              }}
              className="min-h-12 w-full rounded-xl border border-line bg-surface p-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:font-semibold" />
          </div>
          {preview && (
            <button type="button" className="self-start text-sm font-semibold text-link underline"
              onClick={() => { setPreview(null); setValues((s) => ({ ...s, image: undefined, remove_image: true })) }}>Remove picture</button>
          )}
        </div>
      )
    }
    if (f.type === 'images') {
      const added = values.images ?? []
      return (
        <div key={f.name} className="flex flex-col gap-1.5">
          <label htmlFor={`f-${f.name}`} className="text-sm font-semibold">{f.label}</label>
          {(saved.length > 0 || added.length > 0) && (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {saved.map((im) => (
                <li key={im.id} className="relative">
                  <img src={im.url} alt="" className="aspect-square w-full rounded-lg border border-line object-cover" />
                  <button type="button" aria-label="Remove this picture" className="absolute right-1 top-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white"
                    onClick={() => { setSaved((l) => l.filter((x) => x.id !== im.id)); setValues((s) => ({ ...s, remove_images: [...(s.remove_images ?? []), im.id] })) }}>×</button>
                </li>
              ))}
              {added.map((file, i) => (
                <li key={`${file.name}-${i}`} className="relative">
                  <img src={URL.createObjectURL(file)} alt="" className="aspect-square w-full rounded-lg border border-primary object-cover" />
                  <button type="button" aria-label="Remove this picture" className="absolute right-1 top-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white"
                    onClick={() => setValues((s) => ({ ...s, images: s.images.filter((_, n) => n !== i) }))}>×</button>
                </li>
              ))}
            </ul>
          )}
          <input id={`f-${f.name}`} type="file" multiple accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? [])
              if (files.length) setValues((s) => ({ ...s, images: [...(s.images ?? []), ...files] }))
              e.target.value = ''
            }}
            className="min-h-12 w-full rounded-xl border border-line bg-surface p-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:font-semibold" />
          <p className="text-xs text-muted">JPG, PNG or WebP, up to 4 MB each. You can add more than one at a time.</p>
        </div>
      )
    }
    return <TextField key={f.name} label={f.label} type={f.type ?? 'text'} min={minFor(f)} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} error={error} />
  }

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel as="form" onSubmit={submit} noValidate className="flex max-h-[90vh] w-full max-w-[560px] flex-col gap-4 overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <DialogTitle className="font-head text-xl font-bold">{title}</DialogTitle>
          {fields.map(field)}
          {error && <p role="alert" className="font-semibold text-link">{error}</p>}
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="md" disabled={busy}>{busy ? 'Saving...' : 'Save'}</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
