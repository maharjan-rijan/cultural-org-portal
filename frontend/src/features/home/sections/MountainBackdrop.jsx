/** Himalayan skyline that sits at the bottom of the hero. Colours come from theme variables. */
export default function MountainBackdrop() {
  return (
    <svg
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-x-0 -bottom-px block h-[clamp(120px,15vw,210px)] w-full"
    >
      <path
        d="M0 220V140L120 90L200 120L330 40L430 110L560 70L680 130L820 50L940 120L1080 80L1200 125L1320 70L1440 110V220Z"
        style={{ fill: 'var(--peak-far)' }}
      />
      <path
        d="M0 220V170L160 110L260 150L420 80L540 150L700 100L860 160L1000 90L1160 150L1300 105L1440 150V220Z"
        style={{ fill: 'var(--peak-mid)' }}
      />
      <path
        d="M160 110 L69 144 L122 134 L157 147 L196 137 L245 144Z M420 80 L342 114 L383 104 L410 117 L440 107 L478 114Z M700 100 L591 134 L651 124 L691 137 L735 127 L791 134Z M1000 90 L932 124 L980 114 L1011 127 L1046 117 L1091 124Z M1300 105 L1194 139 L1258 129 L1300 142 L1347 132 L1406 139Z"
        style={{ fill: 'var(--snow)', opacity: 0.92 }}
      />
      <path d="M0 220V192C240 162 480 206 720 186S1200 166 1440 192V220Z" style={{ fill: 'var(--bg)' }} />
    </svg>
  )
}
