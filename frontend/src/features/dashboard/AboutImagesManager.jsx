import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { aboutImagesApi } from '@/api/content'
import { errorText } from '@/api/admin'
import Button from '@/components/ui/Button'
import { cx } from '@/utils/cx'

/**
 * The Community photo of the About us page: ONE picture, uploaded from the device or chosen from the Gallery.
 * Choosing another one replaces it.
 */
export default function AboutImagesManager() {
  const qc = useQueryClient()
  const [file, setFile] = useState(null)
  const [picked, setPicked] = useState('') // path of a gallery picture
  const [open, setOpen] = useState(false)
  const list = useQuery({ queryKey: ['about-images', 'admin'], queryFn: aboutImagesApi.list })
  const gallery = useQuery({ queryKey: ['about-images', 'gallery'], queryFn: aboutImagesApi.gallery, enabled: open })
  const refresh = () => { qc.invalidateQueries({ queryKey: ['about-images'] }) }

  const save = useMutation({
    mutationFn: () => aboutImagesApi.add({ files: file ? [file] : [], galleryPaths: !file && picked ? [picked] : [] }),
    onSuccess: () => { setFile(null); setPicked(''); setOpen(false); refresh() },
  })
  const remove = useMutation({ mutationFn: aboutImagesApi.remove, onSuccess: refresh })

  const current = (list.data ?? [])[0]
  const pickable = gallery.data ?? []
  const ready = !!file || !!picked

  return (
    <div className="flex flex-col gap-4 p-5 pt-0">
      <p className="text-sm text-muted">
        This is the Community photo beside "Who we are" on the About us page. Choose one picture: upload it from your device or pick one from the Gallery. A new choice replaces the old one.
      </p>

      <div className="flex flex-wrap items-start gap-4">
        <div className="relative w-full max-w-[280px]">
          {current
            ? <img src={current.url} alt="Current Community photo" className="aspect-[4/3] w-full rounded-xl border border-line object-cover" />
            : <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-dashed border-line bg-soft text-sm text-muted">No picture chosen yet</div>}
          {current?.from_gallery && <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">From Gallery</span>}
        </div>
        {current && (
          <Button size="md" variant="outline" disabled={remove.isPending} onClick={() => remove.mutate(current.id)}>
            {remove.isPending ? 'Removing...' : 'Remove picture'}
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="about-file" className="text-sm font-semibold">Upload from your device</label>
        <input id="about-file" type="file" accept="image/jpeg,image/png,image/webp"
          onChange={(e) => { setFile(e.target.files?.[0] ?? null); setPicked('') }}
          className="min-h-12 w-full rounded-xl border border-line bg-surface p-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:font-semibold" />
        <p className="text-xs text-muted">JPG, PNG or WebP, up to 4 MB.</p>
        {file && <p className="text-sm text-muted">Ready: {file.name}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Button size="md" variant="outline" className="self-start" onClick={() => setOpen((o) => !o)}>{open ? 'Hide gallery pictures' : 'Choose from Gallery'}</Button>
        {open && (gallery.isPending ? <p role="status" className="text-muted">Loading...</p>
          : pickable.length === 0 ? <p className="text-muted">No published gallery pictures yet.</p>
          : (
            <ul className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5">
              {pickable.map((g) => {
                const on = picked === g.path
                return (
                  <li key={g.path}>
                    <button type="button" aria-pressed={on} title={g.album} onClick={() => { setPicked(on ? '' : g.path); setFile(null) }}
                      className={cx('block w-full overflow-hidden rounded-lg border-2', on ? 'border-primary' : 'border-transparent')}>
                      <img src={g.url} alt={g.album} className="aspect-square w-full object-cover" />
                    </button>
                  </li>
                )
              })}
            </ul>
          ))}
      </div>

      {(save.isError || remove.isError) && <p role="alert" className="font-semibold text-link">{errorText(save.error ?? remove.error)}</p>}
      <div>
        <Button size="md" disabled={save.isPending || !ready} onClick={() => save.mutate()}>
          {save.isPending ? 'Saving...' : current ? 'Replace Community photo' : 'Use as Community photo'}
        </Button>
      </div>
    </div>
  )
}
