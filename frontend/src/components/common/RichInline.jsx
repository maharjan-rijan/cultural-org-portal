import { useMemo } from 'react'
import { hasHtml, sanitizeHtml } from '@/utils/sanitizeHtml'

/**
 * Short rich text inside a heading, label or list item. Plain text stays plain; formatted text is cleaned and shown
 * without block tags, so a paragraph or heading from the editor never breaks the layout around it.
 */
export default function RichInline({ html }) {
  const safe = useMemo(() => {
    if (!hasHtml(html)) return null
    return sanitizeHtml(html)
      .replace(/<\/(p|h2|h3)>\s*<(p|h2|h3)>/gi, '<br>')
      .replace(/<\/?(p|h2|h3)>/gi, '')
  }, [html])
  if (html == null || html === '') return null
  if (safe === null) return String(html)
  return <span dangerouslySetInnerHTML={{ __html: safe }} />
}
