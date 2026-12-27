import { forwardRef, useId } from 'react'
import FieldMessage from '@/components/form/FieldMessage'

const CheckboxField = forwardRef(function CheckboxField({ children, error, ...props }, ref) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-[15px] leading-snug">
        <input
          id={id}
          ref={ref}
          type="checkbox"
          aria-invalid={!!error}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-line accent-[var(--primary)]"
          {...props}
        />
        <span>{children}</span>
      </label>
      <FieldMessage error={error} />
    </div>
  )
})

export default CheckboxField
