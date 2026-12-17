// Rich text is stored as a small, safe subset of HTML. The server cleans it on save (App\Support\Html) and
// this cleans it again before it is shown, so nothing else (scripts, styles, links, event handlers) can get through.
const ALLOWED = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI', 'H2', 'H3'])

export const hasHtml = (s) => /<\/?[a-z][\s\S]*?>/i.test(s ?? '')

/** HTML -> plain text (for excerpts, search, page descriptions). */
export function htmlToText(html) {
  if (!hasHtml(html)) return html ?? ''
  const doc = new DOMParser().parseFromString(String(html).replace(/<\/(p|li|h2|h3)>/gi, ' </$1>').replace(/<br\s*\/?>/gi, ' '), 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

export function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(`<body>${html ?? ''}`, 'text/html')
  const clean = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) return                       // text
      if (child.nodeType !== 1 || !ALLOWED.has(child.tagName)) {
        if (child.nodeType === 1 && ['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(child.tagName)) child.remove()
        else { clean(child); child.replaceWith(...Array.from(child.childNodes)) }   // keep the text of unknown tags
        return
      }
      Array.from(child.attributes).forEach((a) => child.removeAttribute(a.name))    // no attributes at all
      clean(child)
    })
  }
  clean(doc.body)
  return doc.body.innerHTML
}
