import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { downloadsApi } from '@/api/content'
import { errorText } from '@/api/admin'
import DashHeader from '@/components/dashboard/DashHeader'
import DataTable from '@/components/dashboard/DataTable'
import ConfirmDialog from '@/components/dashboard/ConfirmDialog'
import TextField from '@/components/form/TextField'
import SelectField from '@/components/form/SelectField'
import Button from '@/components/ui/Button'

export const DOWNLOAD_CATEGORIES = ['Forms', 'Constitution and policy', 'Reports', 'Notices', 'Publications']
const options = DOWNLOAD_CATEGORIES.map((c) => ({ value: c, label: c }))

/** Secretary of the central committee: upload and delete the PDF forms the public downloads from /downloads. */
export default function DownloadsAdminPage() {
  const qc = useQueryClient()
  const fileRef = useRef(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Forms')
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [removing, setRemoving] = useState(null)

  const list = useQuery({ queryKey: ['downloads', 'admin'], queryFn: downloadsApi.adminList })
  const refresh = () => { qc.invalidateQueries({ queryKey: ['downloads'] }) }
  const upload = useMutation({
    mutationFn: () => downloadsApi.upload({ title: title.trim(), category, file }),
    onSuccess: () => { setTitle(''); setFile(null); if (fileRef.current) fileRef.current.value = ''; refresh() },
  })
  const remove = useMutation({ mutationFn: () => downloadsApi.remove(removing.id), onSuccess: () => { setRemoving(null); refresh() } })

  const choose = (f) => {
    setFileError('')
    if (!f) return setFile(null)
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) { setFileError('Choose a PDF file.'); return setFile(null) }
    if (f.size > 10 * 1024 * 1024) { setFileError('The file is larger than 10 MB.'); return setFile(null) }
    setFile(f)
    if (!title.trim()) setTitle(f.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '))
  }

  const columns = [
    { key: 'title', header: 'Title' },
    { key: 'category', header: 'Category' },
    { key: 'size', header: 'Size' },
    { key: 'date', header: 'Uploaded' },
    {
      key: 'actions', header: 'Actions',
      render: (r) => (
        <span className="flex gap-2">
          <a href={r.href} className="inline-flex min-h-9 items-center font-bold text-link underline">Download</a>
          <button type="button" className="inline-flex min-h-9 items-center font-bold text-link underline" onClick={() => { remove.reset(); setRemoving(r) }}>Delete</button>
        </span>
      ),
    },
  ]

  return (
    <>
      <DashHeader title="PDF forms" subtitle="Upload forms for the public Downloads page. Anyone can download them." />

      <form className="mb-8 grid max-w-[760px] gap-4 rounded-2xl border border-line bg-surface p-5" noValidate
        onSubmit={(e) => { e.preventDefault(); if (!file) return setFileError('Choose a PDF file.'); upload.mutate() }}>
        <h2 className="font-head text-lg font-bold">Upload a form</h2>
        <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <SelectField label="Category" value={category} options={options} onChange={setCategory} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pdf-file" className="text-sm font-semibold">PDF file (up to 10 MB)</label>
          <input id="pdf-file" ref={fileRef} type="file" accept="application/pdf,.pdf" onChange={(e) => choose(e.target.files?.[0])}
            className="min-h-12 w-full rounded-xl border border-line bg-surface p-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:font-semibold" />
          {fileError && <p role="alert" className="text-[13px] font-semibold text-link">{fileError}</p>}
        </div>
        {upload.isError && <p role="alert" className="font-semibold text-link">{errorText(upload.error)}</p>}
        <div><Button type="submit" size="md" disabled={upload.isPending || !title.trim()}>{upload.isPending ? 'Uploading...' : 'Upload'}</Button></div>
      </form>

      {list.isPending ? <p role="status" className="text-muted">Loading...</p>
        : list.isError ? <p role="alert" className="font-semibold text-link">{errorText(list.error)}</p>
        : <DataTable caption="Uploaded forms" rows={list.data} columns={columns} empty="No forms uploaded yet." />}

      <ConfirmDialog open={!!removing} title="Delete this form?" confirmLabel="Delete"
        text={removing ? `"${removing.title}" will no longer be available for download.${remove.isError ? ` ${errorText(remove.error)}` : ''}` : ''}
        onConfirm={() => remove.mutate()} onClose={() => setRemoving(null)} />
    </>
  )
}
