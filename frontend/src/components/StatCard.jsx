export default function StatCard({ label, value, sub, color = 'blue', icon, onClick }) {
  const COLOR_MAP = {
    blue:    { card: 'bg-sky-50/60 border-sky-100',       iconBg: 'bg-blue-600 text-white',       arrow: 'text-blue-600' },
    teal:    { card: 'bg-teal-50/70 border-teal-100',     iconBg: 'bg-teal-500 text-white',       arrow: 'text-teal-600' },
    emerald: { card: 'bg-emerald-50/70 border-emerald-100', iconBg: 'bg-emerald-500 text-white',  arrow: 'text-emerald-600' },
    amber:   { card: 'bg-amber-50/70 border-amber-100',   iconBg: 'bg-amber-500 text-white',      arrow: 'text-amber-600' },
    rose:    { card: 'bg-rose-50/70 border-rose-100',     iconBg: 'bg-rose-500 text-white',       arrow: 'text-rose-600' },
    indigo:  { card: 'bg-indigo-50/70 border-indigo-100', iconBg: 'bg-indigo-500 text-white',     arrow: 'text-indigo-600' },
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
          <span className="text-xs font-semibold text-slate-600 block truncate">{label}</span>
          <div className="flex items-baseline justify-between gap-2 mt-0.5">
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none">{value}</span>
            {onClick && <span className={`text-sm font-bold ${theme.arrow}`}>›</span>}
          </div>
          {sub && <span className="text-[11px] text-slate-500 font-medium block mt-1 truncate">{sub}</span>}
        </div>
      </div>
    </div>
  )
}
