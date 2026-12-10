/**
 * Put a Laravel error response into react-hook-form.
 * 422 -> per-field errors; anything else -> errors.root.server (show it in an alert).
 */
export function applyServerErrors(error, setError) {
  const res = error?.response
  if (res?.status === 422 && res.data?.errors) {
    Object.entries(res.data.errors).forEach(([field, messages]) => {
      setError(field, { type: 'server', message: messages[0] })
    })
    return
  }
  const message =
    res?.data?.message ||
    (error?.request
      ? 'Cannot reach the server. Check your connection and try again.'
      : 'Something went wrong. Please try again.')
  setError('root.server', { type: 'server', message })
}
