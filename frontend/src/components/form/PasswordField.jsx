import { forwardRef, useState } from 'react'
import { Description, Field, Input, Label } from '@headlessui/react'
import { cx } from '@/utils/cx'
import Icon from '@/components/ui/Icon'
import { inputCls } from '@/components/form/styles'
import FieldMessage from '@/components/form/FieldMessage'

/** Password input with show/hide button. `labelAction` renders on the label row (e.g. "Forgot password?"). */
const PasswordField = forwardRef(function PasswordField({ label, error, hint, labelAction, className, ...props }, ref) {
  const [show, setShow] = useState(false)
  return (
    <Field className={cx('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between gap-3">
        <Label className="text-sm font-semibold">{label}</Label>
        {labelAction}
      </div>
      <div className="relative">
        <Input ref={ref} type={show ? 'text' : 'password'} invalid={!!error} className={cx(inputCls, 'pr-12')} {...props} />
        <button
          type="button"
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          onClick={() => setShow((s) => !s)}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted"
        >
          <Icon name={show ? 'eyeOff' : 'eye'} size={20} />
        </button>
      </div>
      <FieldMessage as={Description} error={error} hint={hint} />
    </Field>
  )
})

export default PasswordField
