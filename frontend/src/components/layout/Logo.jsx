export default function Logo({ size = 48, light = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill={light ? '#9DBBFF' : 'var(--band)'} />
      <path d="M24 7l4.5 11.5L40 24l-11.5 5.5L24 41l-4.5-11.5L8 24l11.5-5.5z" fill={light ? '#003893' : '#FFFFFF'} />
      <circle cx="24" cy="24" r="5" fill={light ? '#9DBBFF' : 'var(--primary)'} />
    </svg>
  )
}
