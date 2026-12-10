const targets = (url, title) => [
  { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  { label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
  { label: 'Viber', href: `viber://forward?text=${encodeURIComponent(`${title} ${url}`)}` },
]

export default function ShareButtons({ title, url = typeof window !== 'undefined' ? window.location.href : '' }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold text-muted">Share:</span>
      {targets(url, title).map((t) => (
        <a key={t.label} href={t.href} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold hover:text-link">
          {t.label}
        </a>
      ))}
    </div>
  )
}
