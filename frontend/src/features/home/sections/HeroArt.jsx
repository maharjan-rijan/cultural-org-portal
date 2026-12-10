/** Decorative arched window with lattice and sun. */
export default function HeroArt() {
  return (
    <svg
      viewBox="0 0 400 480"
      className="block w-full max-w-[440px]"
      role="img"
      aria-label="Decorative arched window with a lattice pattern and a rising sun"
    >
      <defs>
        <pattern id="hero-lattice" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0H26M0 0V26" style={{ stroke: 'var(--primary)', strokeWidth: 2, fill: 'none' }} />
        </pattern>
        <clipPath id="hero-arch">
          <path d="M62 452V196a138 138 0 0 1 276 0V452Z" />
        </clipPath>
      </defs>
      <path d="M36 468V196a164 164 0 0 1 328 0V468Z" style={{ fill: 'var(--accent)' }} />
      <path d="M62 452V196a138 138 0 0 1 276 0V452Z" style={{ fill: 'var(--surface)' }} />
      <g clipPath="url(#hero-arch)">
        <rect x="62" y="40" width="276" height="420" fill="url(#hero-lattice)" opacity=".55" />
      </g>
      <path d="M112 436V210a88 88 0 0 1 176 0V436Z" style={{ fill: 'var(--bg)', stroke: 'var(--primary)', strokeWidth: 4 }} />
      <circle cx="200" cy="232" r="52" style={{ fill: 'var(--primary)' }} />
      <circle cx="200" cy="232" r="30" fill="#FFFFFF" />
      <path d="M112 436h176M96 452h208" style={{ stroke: 'var(--primary)', strokeWidth: 4, fill: 'none' }} />
      <path d="M126 400h148M140 380h120" style={{ stroke: 'var(--accent)', strokeWidth: 5, fill: 'none', strokeLinecap: 'round' }} />
      <rect x="24" y="468" width="352" height="10" rx="5" style={{ fill: 'var(--primary)' }} />
    </svg>
  )
}
