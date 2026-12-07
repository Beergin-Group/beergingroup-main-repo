import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import Spinner from '../components/Spinner'
import AdherenceRing from '../components/AdherenceRing'
import Icon from '../components/Icons'

export default function Adherence() {
  const { activeDependentId } = useAuth()
  const [summary, setSummary] = useState(null)
  const [weekly, setWeekly] = useState([])
  const [loading, setLoading] = useState(true)

  const loadAdherence = useCallback(async () => {
    try {
      setLoading(true)
      const params = {}
      if (activeDependentId) params.dependent_id = activeDependentId
      const [sumRes, weekRes] = await Promise.all([
        api.get('/adherence/summary', { params }),
        api.get('/adherence/weekly', { params })
      ])
      if (sumRes.data?.success) setSummary(sumRes.data.data)
      if (weekRes.data?.success) setWeekly(weekRes.data.data || [])
    } catch (err) {
      console.error('Failed to load adherence report:', err)
    } finally {
      setLoading(false)
    }
  }, [activeDependentId])

  useEffect(() => {
    loadAdherence()
  }, [loadAdherence])

  if (loading && !summary) return <Spinner label="Generating adherence analytics..." />

  const breakdown = summary?.medicine_breakdown || []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Adherence Report"
        subtitle="Monitor your medication adherence analytics, daily streaks, and prescription breakdown."
        actions={
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold px-3 py-2 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 inline-flex items-center gap-1.5">
              <Icon name="flame" className="w-3.5 h-3.5" /> {summary?.current_streak_days || 0} Day Streak
            </span>
            <button type="button" onClick={loadAdherence} className="btn-secondary">
              ↻ Refresh Report
            </button>
          </div>
        }
      />

      {/* Top Row: Overall Progress Ring + 4 Stat Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-4 card p-6 flex items-center justify-center">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <AdherenceRing
              percentage={summary?.overall_rate || 0}
              size={156}
              strokeWidth={14}
              label="Overall"
              sublabel="Adherence"
            />
            <div className="text-center sm:text-left">
              <p className="text-sm font-extrabold text-slate-100">30-Day Compliance</p>
              <p className="text-xs text-slate-400 mt-1 max-w-[180px] leading-relaxed">
                {(summary?.overall_rate || 0) >= 80
                  ? 'Excellent adherence! Keep maintaining your schedule.'
                  : 'Stay consistent with daily reminders to raise your score.'}
              </p>
            </div>
          </div>
        </div>

        <div className="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Doses"
            value={summary?.total_logged_doses || 0}
            sub="logged events"
            color="blue"
            icon={<Icon name="clipboard" className="w-5 h-5" />}
          />
          <StatCard
            label="Taken Doses"
            value={summary?.taken_doses || 0}
            sub="completed on track"
            color="emerald"
            icon={<Icon name="check" className="w-5 h-5" strokeWidth={2.4} />}
          />
          <StatCard
            label="Missed Doses"
            value={summary?.missed_doses || 0}
            sub="overdue pending"
            color="rose"
            icon={<Icon name="alert" className="w-5 h-5" />}
          />
          <StatCard
            label="Skipped Doses"
            value={summary?.skipped_doses || 0}
            sub="marked as skipped"
            color="indigo"
            icon={<Icon name="x" className="w-5 h-5" strokeWidth={2.4} />}
          />
        </div>
      </div>

      {/* Middle Row: Adherence Trend Chart (Left) + By Medicine Progress Bars (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-extrabold text-slate-100">Adherence Trend (Past 7 Days)</h2>
            <span className="text-xs font-semibold text-slate-500">Daily compliance %</span>
          </div>
          <div className="grid grid-cols-7 gap-3 text-center">
            {weekly.map((day, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <span className="text-[11px] font-bold uppercase text-slate-500 mb-2">{day.day_name}</span>
                <div className="w-full max-w-[44px] bg-slate-800 rounded-xl h-32 relative flex items-end overflow-hidden p-1">
                  <div
                    className={`w-full rounded-lg transition-all duration-500 ${
                      day.total_doses === 0
                        ? 'bg-slate-700'
                        : day.rate >= 80
                        ? 'bg-blue-600'
                        : day.rate >= 50
                        ? 'bg-amber-400'
                        : 'bg-rose-400'
                    }`}
                    style={{ height: `${day.total_doses === 0 ? 0 : Math.max(12, day.rate)}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-200 mt-2 font-mono">
                  {day.total_doses === 0 ? '—' : `${day.rate}%`}
                </span>
                <span className="text-[10px] text-slate-500">
                  {day.taken_doses}/{day.total_doses}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 card p-6">
          <h2 className="text-base font-extrabold text-slate-100 mb-4">By Medicine</h2>
          {breakdown.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No medication breakdown available yet.
            </div>
          ) : (
            <div className="space-y-4">
              {breakdown.slice(0, 5).map(med => (
                <div key={`bar-${med.id}`} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200 truncate pr-2">{med.name}</span>
                    <span className="font-mono font-bold text-slate-300">{med.adherence_rate}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${med.adherence_rate}%`,
                        backgroundColor: med.color || '#2563EB'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Per-Medication Compliance Breakdown Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/70">
          <h2 className="text-base font-extrabold text-slate-100">Per-Medication Compliance Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/70">
              <tr>
                <th className="px-6 py-3.5">Medicine</th>
                <th className="px-6 py-3.5">Dosage</th>
                <th className="px-6 py-3.5">Taken / Scheduled</th>
                <th className="px-6 py-3.5">Compliance Rate</th>
                <th className="px-6 py-3.5">Stock Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {breakdown.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-slate-500">
                    No medications recorded yet.
                  </td>
                </tr>
              ) : (
                breakdown.map(med => (
                  <tr key={med.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: med.color || '#2563EB' }}
                        />
                        <span>{med.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">{med.dosage}</td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-300">
                      {med.taken_doses} / {med.total_doses} doses
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-24 bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-blue-600 h-full rounded-full"
                            style={{ width: `${med.adherence_rate}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-200">{med.adherence_rate}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      <span className={med.is_low_stock ? 'text-amber-400 font-bold' : 'text-slate-300'}>
                        {med.stock_count} units {med.is_low_stock && '(Low)'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
