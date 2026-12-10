/**
 * Line-art skyline (Himalayas, stupas, pagoda, prayer flags, city blocks).
 * Original drawing, stroke only; colour comes from the parent via `currentColor`.
 */
const FLAG_COLORS = ['var(--accent)', 'var(--primary)', 'var(--band)', 'var(--primary)']

// point on a quadratic curve
const quad = (p0, p1, p2, t) => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1],
]

const flagStart = [420, 66]
const flagCtrl = [560, 112]
const flagEnd = [700, 60]
const flags = Array.from({ length: 11 }, (_, i) => quad(flagStart, flagCtrl, flagEnd, (i + 1) / 12))

// city blocks on the right: x, width, height
const blocks = [
  [820, 70, 52], [895, 56, 74], [955, 70, 46],
  [1050, 60, 62], [1115, 85, 44],
]

function Windows({ x, w, h }) {
  const cols = Math.floor((w - 10) / 14)
  const rows = Math.floor((h - 14) / 16)
  const items = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      items.push(<rect key={`${r}-${c}`} x={x + 8 + c * 14} y={190 - h + 10 + r * 16} width="7" height="9" />)
  return <>{items}</>
}

export default function SkylineBackdrop({ className = '' }) {
  return (
    <svg viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
        {/* Himalayan ridge */}
        <path d="M0 130 L110 102 L190 114 L300 64 L360 90 L450 44 L530 94 L620 74 L720 36 L810 90 L900 72 L1000 106 L1100 92 L1200 120" />
        <path d="M450 44 L420 70 L440 66 L456 80 M720 36 L690 66 L712 62 L730 78 M300 64 L278 84 L296 80" />

        {/* prayer flags */}
        <path d={`M${flagStart} Q${flagCtrl} ${flagEnd}`} />
        {flags.map(([x, y], i) => (
          <path key={i} d={`M${x - 5} ${y} h10 v12 h-10 Z`} stroke={FLAG_COLORS[i % 4]} fill={FLAG_COLORS[i % 4]} fillOpacity=".5" />
        ))}

        {/* everything below is filled so the ridge does not show through */}
        <g fill="var(--surface)">
          {/* three-tier pagoda temple */}
          <rect x="132" y="150" width="56" height="40" />
          <path d="M118 150 H202 L188 134 H132 Z" />
          <rect x="140" y="124" width="40" height="10" />
          <path d="M128 124 H192 L180 108 H140 Z" />
          <rect x="146" y="100" width="28" height="8" />
          <path d="M140 100 H180 L160 82 Z M160 82 V64" />

          {/* tall tower */}
          <rect x="248" y="76" width="34" height="114" />
          <path d="M248 100 H282 M248 124 H282 M248 148 H282 M244 76 H286 L265 54 Z M265 54 V38" />

          {/* stupa 1 */}
          <path d="M346 190 A74 64 0 0 1 494 190 Z" />
          <rect x="406" y="106" width="28" height="22" />
          <path d="M410 106 H430 L420 66 Z M414 94 H426 M416 82 H424 M420 66 V54" />

          {/* low houses between the stupas */}
          <rect x="500" y="158" width="64" height="32" />
          <path d="M494 158 H570 L560 146 H504 Z" />
          <rect x="574" y="146" width="40" height="44" />

          {/* stupa 2 */}
          <path d="M620 190 A80 70 0 0 1 780 190 Z" />
          <rect x="684" y="98" width="32" height="22" />
          <path d="M688 98 H712 L700 58 Z M692 86 H708 M695 74 H705 M700 58 V46" />

          {/* city blocks */}
          {blocks.map(([x, w, h]) => (
            <g key={x}>
              <rect x={x} y={190 - h} width={w} height={h} />
              <path d={`M${x - 4} ${190 - h} H${x + w + 4}`} />
              <Windows x={x} w={w} h={h} />
            </g>
          ))}

          {/* domed tower on the right */}
          <rect x="1000" y="104" width="36" height="86" />
          <path d="M996 104 H1040 M1002 104 A16 16 0 0 1 1034 104 M1018 88 V76" />
        </g>

        {/* ground */}
        <path d="M0 190 H1200 M0 197 H1200" />
      </g>
    </svg>
  )
}
