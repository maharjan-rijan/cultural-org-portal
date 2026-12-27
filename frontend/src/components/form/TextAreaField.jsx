import { forwardRef } from 'react'
import { Description, Field, Label, Textarea } from '@headlessui/react'
import { cx } from '@/utils/cx'
import RichTextEditor from '@/components/form/RichTextEditor'
import { inputCls } from '@/components/form/styles'
import FieldMessage from '@/components/form/FieldMessage'

const TextAreaField = forwardRef(function TextAreaField({ label, error, hint, className, rows = 5, rich = false, ...props }, ref) {
  // rich: bold / italic / lists. value is an HTML string and onChange receives { target: { value } }.
  if (rich) return <RichTextEditor label={label} error={error} hint={hint} className={className} rows={rows} value={props.value} onChange={props.onChange} />
  return (
    <Field className={cx('flex flex-col gap-1.5', className)}>
      <Label className="text-sm font-semibold">{label}</Label>
      <Textarea ref={ref} rows={rows} invalid={!!error} className={cx(inputCls, 'py-3')} {...props} />
      <FieldMessage as={Description} error={error} hint={hint} />
    </Field>
  )
})

export default TextAreaField
