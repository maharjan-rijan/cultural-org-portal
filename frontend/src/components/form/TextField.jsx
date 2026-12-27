import { forwardRef } from 'react'
import { Description, Field, Input, Label } from '@headlessui/react'
import { cx } from '@/utils/cx'
import { inputCls } from '@/components/form/styles'
import FieldMessage from '@/components/form/FieldMessage'

/** Label + input + hint/error. Works with react-hook-form's register(). */
const TextField = forwardRef(function TextField({ label, error, hint, className, ...props }, ref) {
  return (
    <Field className={cx('flex flex-col gap-1.5', className)}>
      <Label className="text-sm font-semibold">{label}</Label>
      <Input ref={ref} invalid={!!error} className={inputCls} {...props} />
      <FieldMessage as={Description} error={error} hint={hint} />
    </Field>
  )
})

export default TextField
