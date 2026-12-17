import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { aboutImagesApi } from '@/api/content'
import { errorText } from '@/api/admin'
import Button from '@/components/ui/Button'
import { cx } from '@/utils/cx'

/** About us pictures: upload several files, or pick pictures that are already in the Gallery. */
export default function AboutImagesManager() {
  const qc = useQueryClient()
  const [files, setFiles] = useState([])
  const [picked, setPicked] = useState([])
  const [open, setOpen] = useState(false)
  const list = useQuery({ queryKey: ['about-images', 'admin'], queryFn: aboutImagesApi.list })
  const gallery = useQuery({ queryKey: ['about-images', 'gallery'], queryFn: aboutImagesApi.gallery, enabled: open })
  const refresh = () => { qc.invalidateQueries({ queryKey: ['about-images'] }) }

  const add = useMutation({
    mutationFn: () => aboutImagesApi.add({ files, galleryPaths: picked }),
    onSuccess: () => { setFiles([]); setPicked([]); setOpen(false); refresh() },
  })
  const remove = useMutation({ mutationFn: aboutImagesApi.remove, onSuccess: refresh })
  const toggle = (path) => setPicked((l) => (l.includes(path) ? l.filter((p) => p !== path) : [...l, path]))
  const images = list.data ?? []
  const pickable = gallery.data ?? []

  return (
    <div className="flex flex-col gap-4 p-5 pt-0">
      <p className="text-sm text-muted">These pictures show on the About us page. Upload new ones, or choose pictures that are already in the Gallery.</p>

      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((im) => (
            <li key={im.id} className="relative">
              <img src={im.url} alt="" className="aspect-square w-full rounded-lg border border-line object-cover" />
              {im.from_gallery && <span className="absolute bottom-1 left-1 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">Gallery</span>}
              <button type="button" aria-label="Remove this picture" disabled={remove.isPending} onClick={() => remove.mutate(im.id)}
                className="absolute right-1 top-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white">×</button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="about-files" className="text-sm font-semibold">Upload pictures (choose several)</label>
        <input id="about-files" type="file" multiple accept="image/jpeg,image/png,image/webp"
          onChange={(e) => { setFiles((l) => [...l, ...Array.from(e.target.files ?? [])]); e.target.value = '' }}
          className="min-h-12 w-full rounded-xl border border-line bg-surface p-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:font-semibold" />
        {files.length > 0 && <p className="text-sm text-muted">{files.length} picture{files.length === 1 ? '' : 's'} ready: {files.map((f) => f.name).join(', ')}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Button size="md" variant="outline" className="self-start" onClick={() => setOpen((o) => !o)}>{open ? 'Hide gallery pictures' : 'Choose from Gallery'}</Button>
        {open && (gallery.isPending ? <p role="status" className="text-muted">Loading...</p>
          : pickable.length === 0 ? <p className="text-muted">No published gallery pictures yet.</p>
          : (
            <ul className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5">
              {pickable.map((g) => {
                const on = picked.includes(g.path)
                return (
                  <li key={g.path}>
                    <button type="button" aria-pressed={on} title={g.album} onClick={() => toggle(g.path)}
                      className={cx('block w-full overflow-hidden rounded-lg border-2', on ? 'border-primary' : 'border-transparent')}>
                      <img src={g.url} alt={g.album} className="aspect-square w-full object-cover" />
                    </button>
                  </li>
                )
              })}
            </ul>
          ))}
      </div>

      {add.isError && <p role="alert" className="font-semibold text-link">{errorText(add.error)}</p>}
      <div>
        <Button size="md" disabled={add.isPending || (!files.length && !picked.length)} onClick={() => add.mutate()}>
          {add.isPending ? 'Adding...' : `Add to About us${files.length + picked.length ? ` (${files.length + picked.length})` : ''}`}
        </Button>
      </div>
    </div>
  )
}
