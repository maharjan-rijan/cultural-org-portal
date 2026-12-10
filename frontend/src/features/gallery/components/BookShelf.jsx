import PictureSlot from '@/components/common/PictureSlot'

export default function BookShelf({ books }) {
  return (
    <ul className="grid grid-cols-2 gap-5 md:grid-cols-4">
      {books.map((b) => (
        <li key={b.id} className="flex flex-col gap-3">
          <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-line shadow-sm">
            <PictureSlot src={b.cover} alt={`Cover of ${b.title}`} label="Book cover" />
          </div>
          <div>
            <h3 className="font-head text-lg font-bold leading-snug">{b.title}</h3>
            <p className="text-sm text-muted">{b.author} · {b.year}</p>
          </div>
          <a href={b.href} className="inline-flex min-h-11 items-center font-bold text-link">Read / download</a>
        </li>
      ))}
    </ul>
  )
}
