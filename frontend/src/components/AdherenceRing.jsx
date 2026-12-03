/**
 * Reusable Circular Progress Ring for Medication Adherence (Dashboard & Adherence Report).
 */
export default function AdherenceRing({
  percentage = 0,
  size = 148,
  strokeWidth = 12,
  label = 'Adherence',
  sublabel = ''
}) {
  const safePct = Math.max(0, Math.min(100, Math.round(Number(percentage) || 0)))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (safePct / 100) * circumference

  let strokeColor = '#10b981' // Emerald (>= 80)
  let trackColor = '#e2e8f0'
  if (safePct < 50) {
    strokeColor = '#ef4444' // Rose (< 50)
  } else if (safePct < 80) {
    strokeColor = '#10b981' // Keep vibrant green/teal feel per mockup, amber badge handles low warning
    if (safePct < 60) strokeColor = '#f59e0b'
  }

  return (
    <div className="relative inline-flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none tracking-tight">
          {safePct}%
        </span>
        {label && (
          <span className="text-[11px] font-semibold text-slate-500 mt-1 leading-tight">
            {label}
          </span>
        )}
        {sublabel && (
          <span className="text-[10px] font-medium text-slate-400 leading-tight">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  )
}
