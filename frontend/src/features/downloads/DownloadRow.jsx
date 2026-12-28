import { useState } from 'react'
import Icon from '@/components/ui/Icon'
import DocumentPreviewDialog from '@/features/downloads/DocumentPreviewDialog'

/** One downloadable file: icon, title, meta, a Preview button (look before you download) and a download link. */
export default function DownloadRow({ doc }) {
  const [previewing, setPreviewing] = useState(false)
  return (
    <li className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-4 sm:flex-nowrap">
      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-soft text-link"><Icon name="file" size={24} /></span>
      <div className="min-w-0 flex-1">
        <h3 className="font-head text-lg font-bold leading-snug">{doc.title}</h3>
        <p className="text-sm text-muted">{doc.category} · {doc.date}</p>
      </div>
      <span className="rounded-full border border-line px-3 py-1 text-xs font-bold">{doc.type} · {doc.size}</span>
      <button type="button" onClick={() => setPreviewing(true)} aria-label={`Preview ${doc.title}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 font-bold hover:bg-soft max-sm:flex-1 max-sm:justify-center">
        <Icon name="eye" size={18} strokeWidth={2} /> Preview
      </button>
      <a href={doc.href} download aria-label={`Download ${doc.title} (${doc.type}, ${doc.size})`}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-bold text-on-primary max-sm:flex-1 max-sm:justify-center">
        <Icon name="download" size={18} strokeWidth={2} /> Download
      </a>
      {previewing && <DocumentPreviewDialog doc={doc} onClose={() => setPreviewing(false)} />}
    </li>
  )
}
