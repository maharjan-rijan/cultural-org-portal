/** Simple accessible bar chart (SVG) with a hidden data table for screen readers. data: [{ label, value }] */
export default function BarChart({ data, title, height = 190 }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  const w = 560
  const pad = { t: 16, b: 28, l: 8, r: 8 }
  const bw = (w - pad.l - pad.r) / data.length
  const ch = height - pad.t - pad.b

  return (
    <figure>
      <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={title} className="h-auto w-full">
        <line x1={pad.l} x2={w - pad.r} y1={height - pad.b} y2={height - pad.b} stroke="var(--line)" />
        {data.map((d, i) => {
          const h = (d.value / max) * ch
          const x = pad.l + i * bw + bw * 0.18
          return (
            <g key={d.label}>
              <rect x={x} y={height - pad.b - h} width={bw * 0.64} height={h} rx="4" fill="var(--accent)" />
              <text x={x + bw * 0.32} y={height - pad.b - h - 4} textAnchor="middle" fontSize="11" fill="var(--ink)">{d.value}</text>
              <text x={x + bw * 0.32} y={height - 9} textAnchor="middle" fontSize="11" fill="var(--muted)">{d.label}</text>
            </g>
          )
        })}
      </svg>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>{data.map((d) => <tr key={d.label}><th scope="row">{d.label}</th><td>{d.value}</td></tr>)}</tbody>
      </table>
    </figure>
  )
}
