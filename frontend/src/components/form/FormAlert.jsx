/** Form-level error (server message, network error). Renders nothing when empty. */
export default function FormAlert({ message }) {
  if (!message) return null
  return (
    <div role="alert" className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-[15px] font-semibold text-link">
      {message}
    </div>
  )
}
