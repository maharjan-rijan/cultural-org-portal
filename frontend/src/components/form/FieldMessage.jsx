/**
 * The line under a form field: the error (red, announced to screen readers) or else the hint.
 * Inside a Headless UI <Field> pass `as={Description}` so the message is linked to the input.
 */
export default function FieldMessage({ error, hint, as: Tag = 'p' }) {
  if (error) return <Tag role="alert" className="text-[13px] font-semibold text-link">{error}</Tag>
  return hint ? <Tag className="text-[13px] text-muted">{hint}</Tag> : null
}
