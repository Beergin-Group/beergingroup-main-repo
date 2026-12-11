export default function Spinner({ label = 'Loading data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-8 h-8 border-[3px] border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
    </div>
  )
}
