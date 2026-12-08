export default function StatusBadge({ status, label }) {
  const STYLES = {
    taken:        'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    upcoming:     'bg-sky-500/10 text-sky-300 border-sky-500/30',
    pending:      'bg-amber-500/10 text-amber-300 border-amber-500/30',
    skipped:      'bg-rose-500/10 text-rose-300 border-rose-500/30',
    in_stock:     'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    low_stock:    'bg-amber-500/10 text-amber-300 border-amber-500/30',
    out_of_stock: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    active:       'bg-teal-500/10 text-teal-300 border-teal-500/30',
  }

  const LABELS = {
    taken:        'Taken',
    upcoming:     'Upcoming',
    pending:      'Pending',
    skipped:      'Skipped',
    in_stock:     'In Stock',
    low_stock:    'Low Stock',
    out_of_stock: 'Out of Stock',
    active:       'Active',
  }

  const s = status?.toLowerCase() || 'pending'
  const style = STYLES[s] || 'bg-slate-800/50 text-slate-300 border-slate-800'
  const text = label || LABELS[s] || status

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}>
      {text}
    </span>
  )
}
