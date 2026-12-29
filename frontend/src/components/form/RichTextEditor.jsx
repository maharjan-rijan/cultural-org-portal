import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { sanitizeHtml } from '@/utils/sanitizeHtml'
import { cx } from '@/utils/cx'
import FieldMessage from '@/components/form/FieldMessage'

const TOOLS = [
  { cmd: 'bold', label: 'Bold', text: 'B', cls: 'font-bold' },
  { cmd: 'italic', label: 'Italic', text: 'I', cls: 'italic' },
  { cmd: 'underline', label: 'Underline', text: 'U', cls: 'underline' },
  { cmd: 'insertUnorderedList', label: 'Bulleted list', text: '•≡' },
  { cmd: 'insertOrderedList', label: 'Numbered list', text: '1.≡' },
]

const isEmpty = (el) => !el.textContent.trim() && !el.querySelector('li')

/**
 * Small rich text editor: bold, italic, underline, bulleted and numbered lists. No library needed.
 * value / onChange work with an HTML string ('' when empty). Pasted text is inserted as plain text.
 */
export default function RichTextEditor({ label, value = '', onChange, error, hint, rows = 5, className }) {
  const id = useId()
  const ref = useRef(null)
  const [active, setActive] = useState({})

  // Load the value in; later changes from outside are applied only while the editor is not being typed in.
  useEffect(() => {
    const el = ref.current
    if (el && document.activeElement !== el && el.innerHTML !== (value ?? '')) el.innerHTML = sanitizeHtml(value)
  }, [value])

  const readState = useCallback(() => {
    if (document.activeElement !== ref.current) return
    setActive(Object.fromEntries(TOOLS.map((t) => [t.cmd, document.queryCommandState(t.cmd)])))
  }, [])
  useEffect(() => {
    document.addEventListener('selectionchange', readState)
    return () => document.removeEventListener('selectionchange', readState)
  }, [readState])

  const emit = () => {
    const el = ref.current
    onChange?.({ target: { value: isEmpty(el) ? '' : el.innerHTML } })
  }
  useEffect(() => { try { document.execCommand('defaultParagraphSeparator', false, 'p') } catch { /* not supported: ignore */ } }, [])
  const run = (cmd) => { ref.current.focus(); document.execCommand(cmd); emit(); readState() }

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <span id={`${id}-l`} className="text-sm font-semibold">{label}</span>
      <div className="w-full rounded-xl border border-line bg-surface text-base text-ink data-invalid:border-primary" data-invalid={error ? '' : undefined}>
        <div role="toolbar" aria-label={`${label} formatting`} className="flex flex-wrap gap-1 border-b border-line p-1.5">
          {TOOLS.map((t) => (
            <button key={t.cmd} type="button" aria-label={t.label} title={t.label} aria-pressed={!!active[t.cmd]}
              onMouseDown={(e) => e.preventDefault()}          // keep the selection in the editor
              onClick={() => run(t.cmd)}
              className={cx('inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm', t.cls, active[t.cmd] ? 'bg-primary text-on-primary' : 'bg-soft')}>
              {t.text}
            </button>
          ))}
        </div>
        <div ref={ref} role="textbox" aria-multiline="true" aria-labelledby={`${id}-l`} contentEditable suppressContentEditableWarning
          onInput={emit} onBlur={emit}
          onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')) }}
          style={{ minHeight: `${rows * 1.6}rem` }}
          className="px-3.5 py-3 outline-none [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-2" />
      </div>
      <FieldMessage error={error} hint={hint} />
    </div>
  )
}
