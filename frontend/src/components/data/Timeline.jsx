import RichInline from '@/components/common/RichInline'
import RichText from '@/components/common/RichText'

/** Vertical timeline. items: [{ year, title, text }] (text may hold rich text). */
export default function Timeline({ items }) {
  return (
    <ol className="relative ml-3 border-l-2 border-line">
      {items.map((item, i) => (
        <li key={i} className="relative pb-9 pl-8 last:pb-0">
          <span
            aria-hidden="true"
            className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-4 border-bg bg-primary"
          />
          <span className="font-head text-lg font-bold text-link"><RichInline html={item.year} /></span>
          <h3 className="mt-0.5 font-head text-xl font-bold leading-snug"><RichInline html={item.title} /></h3>
          <RichText html={item.text} className="mt-1 max-w-[560px] leading-relaxed text-muted" />
        </li>
      ))}
    </ol>
  )
}
