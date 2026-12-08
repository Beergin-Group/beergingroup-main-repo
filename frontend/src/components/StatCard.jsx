export default function StatCard({ label, value, sub, color = 'blue', icon, onClick }) {
  const COLOR_MAP = {
    blue:    { card: 'bg-sky-500/10 border-sky-500/25',       iconBg: 'bg-blue-600 text-white',       arrow: 'text-blue-400' },
    teal:    { card: 'bg-teal-500/10 border-teal-500/25',     iconBg: 'bg-teal-500 text-white',       arrow: 'text-teal-400' },
    emerald: { card: 'bg-emerald-500/10 border-emerald-500/25', iconBg: 'bg-emerald-500 text-white',  arrow: 'text-emerald-400' },
    amber:   { card: 'bg-amber-500/10 border-amber-500/25',   iconBg: 'bg-amber-500 text-white',      arrow: 'text-amber-400' },
    rose:    { card: 'bg-rose-500/10 border-rose-500/25',     iconBg: 'bg-rose-500 text-white',       arrow: 'text-rose-400' },
    indigo:  { card: 'bg-indigo-500/10 border-indigo-500/25', iconBg: 'bg-indigo-500 text-white',     arrow: 'text-indigo-400' },
  }
  const theme = COLOR_MAP[color] || COLOR_MAP.blue

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border p-4 transition-all ${theme.card} ${
        onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''
      }`}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0 ${theme.iconBg}`}>
            {icon}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <span className="text-xs font-semibold text-slate-500 block truncate">{label}</span>
          <div className="flex items-baseline justify-between gap-2 mt-0.5">
            <span className="text-2xl font-extrabold text-slate-100 tracking-tight leading-none">{value}</span>
            {onClick && <span className={`text-sm font-bold ${theme.arrow}`}>›</span>}
          </div>
          {sub && <span className="text-[11px] text-slate-400 font-medium block mt-1 truncate">{sub}</span>}
        </div>
      </div>
    </div>
  )
}
