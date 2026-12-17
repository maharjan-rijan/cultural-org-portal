import { useMemo } from 'react'
import { hasHtml, sanitizeHtml } from '@/utils/sanitizeHtml'
import { cx } from '@/utils/cx'

const style = '[&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-1 [&_strong]:font-bold [&_b]:font-bold [&_em]:italic [&_i]:italic [&_u]:underline [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:font-head [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:font-head [&_h3]:text-xl [&_h3]:font-bold'

/** Shows text from the rich text editor. Old plain text (no tags) still works: a blank line starts a new paragraph. */
export default function RichText({ html, className }) {
  const safe = useMemo(() => (hasHtml(html) ? sanitizeHtml(html) : null), [html])
  if (!html) return null
  if (safe === null) {
    return <div className={className}>{String(html).split(/\n{2,}/).map((p, i) => <p key={i} className="mb-3 whitespace-pre-line">{p.trim()}</p>)}</div>
  }
  return <div className={cx(style, className)} dangerouslySetInnerHTML={{ __html: safe }} />
}
