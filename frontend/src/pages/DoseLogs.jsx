import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'
import Icon from '../components/Icons'

export function formatDateTime(isoString) {
  if (!isoString) return '—'
  try {
    // For wall-clock times stored as UTC timestamps (e.g., 2026-12-04T20:00:00.000Z)
    // we need to extract the time part directly to avoid timezone shifts
    let timeStr = ''
    if (typeof isoString === 'string' && isoString.includes('T')) {
      const timePart = isoString.split('T')[1].substring(0, 5)
      const [h, m] = timePart.split(':').map(Number)
      const ampm = h >= 12 ? 'PM' : 'AM'
      const formattedH = h % 12 || 12
      timeStr = `${formattedH}:${m < 10 ? '0' + m : m} ${ampm}`
    } else {
      const d = new Date(isoString)
      if (isNaN(d.getTime())) return isoString
      timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    // Extract date from the ISO string to avoid timezone issues
    let dateStr = ''
    if (typeof isoString === 'string' && isoString.includes('T')) {
      const datePart = isoString.split('T')[0]
      const [year, month, day] = datePart.split('-').map(Number)
      const d = new Date(year, month - 1, day)
      dateStr = d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
    } else {
      const d = new Date(isoString)
      if (isNaN(d.getTime())) return isoString
      dateStr = d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
    }

    return `${dateStr} · ${timeStr}`
  } catch (e) {
    return isoString
  }
}

export default function DoseLogs() {
  const { activeDependentId } = useAuth()
  const [logs, setLogs] = useState([])
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [medicineFilter, setMedicineFilter] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const loadLogs = useCallback(async () => {
    try {
      setLoading(true)
      const params = {}
      if (activeDependentId) params.dependent_id = activeDependentId
      // Convert date inputs to ISO strings for backend filtering
      if (startDate) params.start_date = `${startDate}T00:00:00.000Z`
      if (endDate) params.end_date = `${endDate}T23:59:59.999Z`

      const [histRes, medRes] = await Promise.all([
        api.get('/dose-logs/history', { params }),
        api.get('/medicines', { params: activeDependentId ? { dependent_id: activeDependentId } : {} })
      ])
      if (histRes.data?.success) setLogs(histRes.data.data || [])
      if (medRes.data?.success) setMedicines(medRes.data.data || [])
    } catch (err) {
      console.error('Failed to load history:', err)
    } finally {
      setLoading(false)
    }
  }, [activeDependentId, startDate, endDate])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  const filtered = logs.filter(l => {
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter
    const matchesMed = medicineFilter === 'all' || String(l.medicine_id) === String(medicineFilter)
    return matchesStatus && matchesMed
  })

  const handleResetFilters = () => {
    setStatusFilter('all')
    setMedicineFilter('all')
    setStartDate('')
    setEndDate('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dose History"
        subtitle="Track your medication intake history across scheduled, taken, and skipped doses."
        actions={
          <button type="button" onClick={loadLogs} className="btn-secondary">
            ↻ Refresh Log
          </button>
        }
      />

      {/* Unified Filter Bar */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Medicine
            </label>
            <select
              value={medicineFilter}
              onChange={e => setMedicineFilter(e.target.value)}
              className="input-field py-2 text-xs font-semibold"
            >
              <option value="all">All Medicines</option>
              {medicines.map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.dosage})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="input-field py-2 text-xs font-semibold"
            >
              <option value="all">All Status ({logs.length})</option>
              <option value="taken">Taken ({logs.filter(l => l.status === 'taken').length})</option>
              <option value="skipped">Skipped ({logs.filter(l => l.status === 'skipped').length})</option>
              <option value="pending">Pending ({logs.filter(l => l.status === 'pending').length})</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="input-field py-2 text-xs font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="input-field py-2 text-xs font-mono"
            />
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={loadLogs} className="btn-primary flex-1 py-2 text-xs">
              Search
            </button>
            {(statusFilter !== 'all' || medicineFilter !== 'all' || startDate || endDate) && (
              <button type="button" onClick={handleResetFilters} className="btn-secondary py-2 px-3 text-xs">
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading history records..." />
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">
          <Icon name="history" className="w-8 h-8 text-slate-500 block mx-auto mb-2" />
          <p className="text-base font-semibold text-slate-500">No dose records found</p>
          <p className="text-xs mt-1">Dose events will appear here once you take or log your medications.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/70">
                <tr>
                  <th className="px-6 py-3.5">Scheduled Time</th>
                  <th className="px-6 py-3.5">Medicine</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Taken / Recorded Time</th>
                  <th className="px-6 py-3.5">Notes</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-semibold text-slate-200 text-xs whitespace-nowrap">
                      {formatDateTime(log.scheduled_time)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: log.color || '#2563EB' }}
                        />
                        <span className="font-bold text-slate-100">{log.medicine_name}</span>
                        <span className="text-xs text-slate-500">({log.dosage})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {log.status === 'pending' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-amber-500/10 text-amber-300 border-amber-500/30">
                          <Icon name="clock" className="w-3 h-3 animate-pulse" /> Pending
                        </span>
                      ) : (
                        <StatusBadge status={log.status} />
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                      {log.recorded_at ? formatDateTime(log.recorded_at) : '—'}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {log.notes || <span className="text-slate-300 italic">No notes</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm('Soft-delete this log record?')) return
                          try {
                            await api.delete(`/dose-logs/${log.id}`)
                            setLogs(prev => prev.filter(l => l.id !== log.id))
                          } catch (err) {
                            alert(err.response?.data?.message || 'Failed to delete log.')
                          }
                        }}
                        className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
