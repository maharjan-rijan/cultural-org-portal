/** Vertical timeline. items: [{ year, title, text }] */
export default function Timeline({ items }) {
  return (
    <ol className="relative ml-3 border-l-2 border-line">
      {items.map((item) => (
        <li key={item.year + item.title} className="relative pb-9 pl-8 last:pb-0">
          <span
            aria-hidden="true"
            className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-4 border-bg bg-primary"
          />
          <span className="font-head text-lg font-bold text-link">{item.year}</span>
          <h3 className="mt-0.5 font-head text-xl font-bold leading-snug">{item.title}</h3>
          <p className="mt-1 max-w-[560px] leading-relaxed text-muted">{item.text}</p>
        </li>
      ))}
    </ol>
  )
}
