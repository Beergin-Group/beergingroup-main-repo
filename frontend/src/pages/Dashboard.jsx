import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast, startAlarmSound, stopAlarmSound } from '../context/ToastContext'
import api from '../services/api'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'
import AdherenceRing from '../components/AdherenceRing'
import DoseCountdown, { parseDoseTargetTime } from '../components/DoseCountdown'
import Modal from '../components/Modal'
import Icon from '../components/Icons'

export function formatScheduleTime(isoOrTimeStr) {
  if (!isoOrTimeStr) return '—'
  let hours = 0
  let minutes = 0

  if (typeof isoOrTimeStr === 'string' && isoOrTimeStr.includes('T')) {
    const timePart = isoOrTimeStr.split('T')[1].substring(0, 5)
    const [h, m] = timePart.split(':').map(Number)
    hours = h
    minutes = m
  } else if (typeof isoOrTimeStr === 'string' && /^\d{2}:\d{2}$/.test(isoOrTimeStr)) {
    const [h, m] = isoOrTimeStr.split(':').map(Number)
    hours = h
    minutes = m
  } else {
    const d = new Date(isoOrTimeStr)
    if (isNaN(d.getTime())) return String(isoOrTimeStr)
    hours = d.getHours()
    minutes = d.getMinutes()
  }

  const ampm = hours >= 12 ? 'PM' : 'AM'
  const formattedH = hours % 12 || 12
  const formattedM = minutes < 10 ? `0${minutes}` : minutes
  return `${formattedH}:${formattedM} ${ampm}`
}

export function getLocalDateStr(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isDoseDue(scheduledTimeIso) {
  if (!scheduledTimeIso) return true
  const targetDate = parseDoseTargetTime(scheduledTimeIso)
  if (!targetDate) return true
  return new Date().getTime() >= targetDate.getTime()
}

function WeeklyAdherenceChart({ weekly }) {
  const safeDays = Array.isArray(weekly) && weekly.length > 0 ? weekly : []
  if (safeDays.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-xs text-slate-500">
        No weekly adherence data available yet.
      </div>
    )
  }

  const width = 560
  const height = 190
  const padLeft = 38
  const padRight = 18
  const padTop = 26
  const padBottom = 38
  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const points = safeDays.map((d, idx) => {
    const x = safeDays.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (safeDays.length - 1)) * plotW
    const rate = Math.max(0, Math.min(100, Number(d.rate) || 0))
    const y = padTop + plotH - (rate / 100) * plotH
    return { x, y, rate, dayName: d.day_name, date: d.date?.slice(5) || '' }
  })

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 min-w-[420px]">
        <defs>
          <linearGradient id="weeklyAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padTop + plotH - (tick / 100) * plotH
          return (
            <g key={tick}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#26324e" strokeDasharray="3 3" strokeWidth="1" />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#94A3B8" fontWeight="600">
                {tick}%
              </text>
            </g>
          )
        })}

        {/* Area & Line */}
        <path d={areaPath} fill="url(#weeklyAreaGrad)" />
        <path d={linePath} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Data Points & Labels */}
        {points.map((p, idx) => (
          <g key={idx}>
            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="700" fill="#7dd3fc">
              {p.rate}%
            </text>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#111a2c" stroke="#38bdf8" strokeWidth="2.5" />
            <text x={p.x} y={height - 16} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#cbd5e1">
              {p.dayName}
            </text>
            <text x={p.x} y={height - 4} textAnchor="middle" fontSize="9.5" fill="#64748b">
              {p.date}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

export default function Dashboard() {
  const { user, activeDependentId, notificationPrefs } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [medicinesCount, setMedicinesCount] = useState(0)
  const [weeklyReport, setWeeklyReport] = useState([])
  const [overallRate, setOverallRate] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [alarmModalOpen, setAlarmModalOpen] = useState(false)
  const [selectedDose, setSelectedDose] = useState(null)
  const [logNotes, setLogNotes] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const triggeredAlarmKeyRef = useRef(null)

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true)
      const todayParams = { date: getLocalDateStr() }
      const baseParams = {}
      if (activeDependentId) {
        todayParams.dependent_id = activeDependentId
        baseParams.dependent_id = activeDependentId
      }

      const [todayRes, medsRes, weeklyRes, summaryRes] = await Promise.allSettled([
        api.get('/dose-logs/today', { params: todayParams }),
        api.get('/medicines', { params: baseParams }),
        api.get('/adherence/weekly', { params: baseParams }),
        api.get('/adherence/summary', { params: baseParams })
      ])

      if (todayRes.status === 'fulfilled' && todayRes.value.data?.success) {
        setData(todayRes.value.data)
      } else if (todayRes.status === 'rejected') {
        console.error('Failed to load today doses:', todayRes.reason)
        toast.error('Unable to fetch medication schedule.')
      }
      if (medsRes.status === 'fulfilled' && medsRes.value.data?.success) {
        setMedicinesCount((medsRes.value.data.data || []).length)
      }
      if (weeklyRes.status === 'fulfilled' && weeklyRes.value.data?.success) {
        setWeeklyReport(weeklyRes.value.data.data || [])
      }
      if (summaryRes.status === 'fulfilled' && summaryRes.value.data?.success) {
        setOverallRate(summaryRes.value.data.data?.overall_rate ?? null)
      }
    } catch (err) {
      console.error('Failed to load today doses:', err)
      toast.error('Unable to fetch medication schedule.')
    } finally {
      setLoading(false)
    }
  }, [activeDependentId, toast])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleRecordDose = async (dose, status) => {
    stopAlarmSound()
    try {
      setActionLoading(true)
      const res = await api.post('/dose-logs/record', {
        schedule_id: dose.schedule_id,
        medicine_id: dose.medicine_id,
        scheduled_time: dose.scheduled_time,
        status: status,
        notes: logNotes,
        dependent_id: activeDependentId
      })

      if (status === 'taken') {
        toast.success(`Marked ${dose.medicine_name} as Taken!`)
        const updatedStock = res.data?.stock_count ?? res.data?.data?.stock_count
        if (updatedStock !== undefined && updatedStock !== null && Number(updatedStock) <= 5) {
          toast.warning(`Low stock: ${updatedStock} pills remaining. Refill soon!`)
        }
      } else if (status === 'skipped') {
        toast.warning(`Marked ${dose.medicine_name} as Skipped.`)
      } else {
        toast.info(`Updated status for ${dose.medicine_name}.`)
      }

      setModalOpen(false)
      setAlarmModalOpen(false)
      setSelectedDose(null)
      setLogNotes('')
      await loadDashboard()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update dose status'
      toast.error(msg)
    } finally {
      setActionLoading(false)
    }
  }

  const handleAlarmTrigger = useCallback(() => {
    // Global alarm is handled in AppShell across all pages
  }, [])

  const openLogModal = (dose) => {
    setSelectedDose(dose)
    setLogNotes(dose.notes || '')
    setModalOpen(true)
  }

  if (loading && !data) return <Spinner label="Loading your health dashboard..." />

  const summary = data?.summary || { total: 0, taken: 0, skipped: 0, pending: 0, completion_rate: 0 }
  const nextDose = data?.next_dose
  const doses = data?.data || []
  const upcomingDoses = doses.filter(d => d.status === 'upcoming' || d.status === 'pending')
  const countdownDoses = upcomingDoses.length > 0 ? upcomingDoses : (nextDose ? [nextDose] : [])
  const displayAdherence = summary.total > 0 ? summary.completion_rate : (overallRate ?? 0)
  const adherenceLabel = summary.total > 0 ? 'Today' : 'Overall'
  const firstName = user?.name?.trim().split(' ')[0] || 'User'
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

  return (
    <div className="space-y-6">
      {/* Top Row: Greeting Banner + KPI Cards (Left 8 cols) & Medication Adherence Ring (Right 4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 space-y-5">
          {/* Royal Blue Greeting Banner */}
          <div className="relative rounded-2xl bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#3b82f6] text-white p-6 overflow-hidden shadow-lg shadow-blue-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative z-10">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Hello, {firstName}!
              </h1>
              <p className="text-blue-100 text-xs sm:text-sm mt-1 font-medium">
                Stay healthy and don&apos;t forget to take your medication today.
              </p>
              <div className="inline-flex items-center gap-2 mt-4 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-semibold text-white">
                <Icon name="calendar" className="w-3.5 h-3.5" />
                <span>{formattedToday}</span>
              </div>
            </div>

            {/* Subtle Medicine Bottle & Heart Graphic */}
            <div className="relative z-10 hidden sm:flex items-center justify-end flex-shrink-0">
              <svg className="w-36 h-24 drop-shadow-md" viewBox="0 0 180 120" fill="none">
                <g transform="rotate(-18 28 86)">
                  <rect x="10" y="72" width="38" height="18" rx="9" fill="#E0F2FE" />
                  <path d="M29 72H39C43.9706 72 48 76.0294 48 81C48 85.9706 43.9706 90 39 90H29V72Z" fill="#60A5FA" />
                </g>
                <rect x="64" y="22" width="58" height="82" rx="12" fill="#FFFFFF" />
                <rect x="70" y="10" width="46" height="15" rx="5" fill="#93C5FD" />
                <rect x="74" y="42" width="38" height="42" rx="8" fill="#DBEAFE" />
                <path d="M93 52V74M82 63H104" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" />
                <path d="M148 92C148 92 126 78 126 62C126 53 133 47 140 47C144 47 146.5 49 148 52C149.5 49 152 47 156 47C163 47 170 53 170 62C170 78 148 92 148 92Z" fill="#60A5FA" stroke="#E0F2FE" strokeWidth="2.5" />
              </svg>
            </div>
          </div>

          {/* 4 Metric StatCards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <StatCard
              label="Total Medicines"
              value={medicinesCount}
              color="blue"
              onClick={() => navigate('/medicines')}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              }
            />
            <StatCard
              label="Today's Doses"
              value={summary.total}
              color="teal"
              onClick={() => navigate('/schedules')}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              }
            />
            <StatCard
              label="Taken Doses"
              value={summary.taken}
              color="emerald"
              onClick={() => navigate('/dose-logs')}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                </svg>
              }
            />
            <StatCard
              label="Pending / Skipped"
              value={summary.pending + (summary.skipped || 0)}
              color="rose"
              onClick={() => navigate('/adherence')}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
          </div>
        </div>

        {/* Medication Adherence Card */}
        <div className="xl:col-span-4 card flex flex-col justify-between p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-100">Medication Adherence</h2>
            <button
              type="button"
              onClick={() => navigate('/adherence')}
              className="text-xs font-bold text-blue-400 hover:text-blue-300"
            >
              Report →
            </button>
          </div>

          <div className="flex items-center gap-5 my-4">
            <AdherenceRing percentage={displayAdherence} size={136} strokeWidth={12} label={adherenceLabel} />
            <div className="min-w-0">
              <p className="text-base font-extrabold text-emerald-400">
                {displayAdherence >= 80 ? 'Great consistency!' : displayAdherence >= 50 ? 'Keep it up!' : 'Stay on track!'}
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Take your scheduled doses on time to keep your adherence rate high.
              </p>
            </div>
          </div>

          {/* Decorative Progress Bars */}
          <div className="flex items-end justify-end gap-1.5 h-8 pt-2">
            {[28, 40, 52, 65, 80, 95].map((h, i) => (
              <div
                key={i}
                className="w-2.5 rounded-t bg-gradient-to-t from-blue-500 to-emerald-400"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Live Next Dose Countdown & Quick Action Bar */}
      {countdownDoses.length > 0 ? (
        <div className="space-y-3">
          {countdownDoses.map((dose, idx) => {
            const canTakeNow = isDoseDue(dose.scheduled_time)
            return (
              <div
                key={`${dose.schedule_id || 's'}-${dose.medicine_id}-${dose.scheduled_time}-${idx}`}
                className="card bg-gradient-to-r from-blue-500/15 via-blue-500/5 to-transparent border border-blue-500/30 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 flex-shrink-0">
                    <Icon name="pill" className="w-6 h-6" strokeWidth={1.8} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300 bg-blue-500/15 px-2.5 py-0.5 rounded-full">
                        {idx === 0 ? 'Next Scheduled Dose' : 'Upcoming Scheduled Dose'}
                      </span>
                      <StatusBadge status={dose.status} />
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-100 mt-1">
                      {dose.medicine_name}{' '}
                      <span className="text-sm font-semibold text-slate-400">({dose.dosage})</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Scheduled at <strong className="text-slate-300">{formatScheduleTime(dose.scheduled_time)}</strong>
                      {dose.instructions && ` • ${dose.instructions}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-blue-500/25">
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-slate-500 block uppercase">Countdown</span>
                    <DoseCountdown targetTimeIso={dose.scheduled_time} onAlarm={handleAlarmTrigger} />
                  </div>
                  <div className="relative group">
                    <button
                      type="button"
                      onClick={() => handleRecordDose(dose, 'taken')}
                      disabled={actionLoading || !canTakeNow}
                      className={`py-2.5 px-4 rounded-xl text-sm font-bold transition-all shadow-sm ${
                        canTakeNow
                          ? 'btn-primary'
                          : 'bg-slate-800 text-slate-500 border border-slate-800 cursor-not-allowed opacity-70'
                      }`}
                    >
                      {actionLoading ? 'Saving...' : (
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="check" className="w-4 h-4" strokeWidth={2.5} /> Take Now
                        </span>
                      )}
                    </button>
                    {!canTakeNow && (
                      <div className="hidden group-hover:block absolute bottom-full mb-2 right-0 w-48 p-2 bg-slate-900 text-white text-[11px] rounded-lg shadow-lg text-center z-20">
                        Locked: Available when scheduled dose time arrives.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="card p-5 bg-slate-800/40 text-center border-dashed border-2 border-slate-800">
          <Icon name="checkCircle" className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-300">No more upcoming doses scheduled for today!</p>
          <p className="text-xs text-slate-500 mt-1">Great job staying on top of your health regimen.</p>
        </div>
      )}

      {/* Bottom Row: Weekly Adherence Chart (Left 7 cols) + Upcoming Medication List (Right 5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Weekly Adherence Overview */}
        <div className="xl:col-span-7 card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                </svg>
              </span>
              <h2 className="text-base font-extrabold text-slate-100">Weekly Adherence Overview</h2>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-slate-800 text-slate-500">
              This Week
            </span>
          </div>
          <WeeklyAdherenceChart weekly={weeklyReport} />
        </div>

        {/* Upcoming / Today's Medication List */}
        <div className="xl:col-span-5 card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <Icon name="calendar" className="w-4 h-4" />
              </span>
              <h2 className="text-base font-extrabold text-slate-100">Upcoming Medication</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/schedules')}
              className="text-xs font-bold text-blue-400 hover:text-blue-300"
            >
              View All →
            </button>
          </div>

          {doses.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center text-slate-500">
              <Icon name="clipboard" className="w-8 h-8 text-slate-500 mb-2" />
              <p className="text-sm font-semibold text-slate-400">No medication schedules active for today.</p>
              <button
                type="button"
                onClick={() => navigate('/schedules')}
                className="text-xs font-bold text-blue-400 hover:underline mt-2"
              >
                + Add Schedule
              </button>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-80 pr-1">
              {doses.map((dose, idx) => {
                const doseDue = isDoseDue(dose.scheduled_time)
                const isTaken = dose.status === 'taken'
                const isSkipped = dose.status === 'skipped'

                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-800/70 bg-slate-800/50 hover:bg-[#1a2742] hover:border-blue-500/30 transition-all space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm flex-shrink-0"
                          style={{ backgroundColor: dose.color || '#2563EB' }}
                        >
                          <Icon name="pill" className="w-5 h-5" strokeWidth={1.8} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-100 text-sm truncate">{dose.medicine_name}</p>
                          <p className="text-[11px] text-slate-400 capitalize">
                            {dose.dosage} • {dose.form || 'Tablet'}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span className="text-xs font-mono font-bold text-slate-300 block">
                          {formatScheduleTime(dose.scheduled_time)}
                        </span>
                        <div className="mt-1">
                          <StatusBadge status={dose.status} />
                        </div>
                      </div>
                    </div>

                    {!isTaken && (
                      <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-800/70">
                        {isSkipped ? (
                          <button
                            type="button"
                            onClick={() => handleRecordDose(dose, 'pending')}
                            disabled={actionLoading}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 bg-[#111A2C] border border-slate-800 hover:bg-slate-800 transition-colors"
                          >
                            Undo Skip
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRecordDose(dose, 'taken')}
                              disabled={actionLoading || !doseDue}
                              title={!doseDue ? 'Action locked until scheduled dose time arrives' : 'Mark as Taken'}
                              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 transition-colors ${
                                doseDue
                                  ? 'bg-blue-600 text-white hover:bg-blue-500'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Icon name="check" className="w-3 h-3" strokeWidth={2.6} /> Take
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRecordDose(dose, 'skipped')}
                              disabled={actionLoading}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 font-bold text-[11px] hover:bg-rose-500/15 inline-flex items-center gap-1 transition-colors"
                            >
                              <Icon name="x" className="w-3 h-3" strokeWidth={2.6} /> Skip
                            </button>
                            <button
                              type="button"
                              onClick={() => openLogModal(dose)}
                              className="px-2.5 py-1 rounded-lg bg-[#111A2C] border border-slate-800 text-slate-500 font-semibold text-[11px] hover:bg-slate-800 transition-colors"
                            >
                              Notes
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Audible Dose Reminder Alarm Modal */}
      {alarmModalOpen && nextDose && (
        <Modal
          title="Dose Reminder Alert!"
          onClose={() => setAlarmModalOpen(false)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setAlarmModalOpen(false)}
                className="btn-secondary"
              >
                Dismiss / Snooze
              </button>
              <button
                type="button"
                onClick={() => handleRecordDose(nextDose, 'taken')}
                disabled={actionLoading}
                className="btn-primary"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="check" className="w-4 h-4" strokeWidth={2.5} /> Mark as Taken
                </span>
              </button>
            </>
          }
        >
          <div className="text-center py-4 space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto shadow-sm">
              <Icon name="bell" className="w-8 h-8" strokeWidth={1.8} />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-100">
                It&apos;s time to take your {nextDose.medicine_name}!
              </h3>
              <p className="text-sm text-slate-500 mt-1 font-medium">
                Dosage: <strong className="text-blue-300">{nextDose.dosage}</strong> ({nextDose.form || 'Tablet'})
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Scheduled at {formatScheduleTime(nextDose.scheduled_time)}
                {nextDose.instructions && ` • "${nextDose.instructions}"`}
              </p>
            </div>
          </div>
        </Modal>
      )}

      {/* Dose Notes Modal */}
      {modalOpen && selectedDose && (
        <Modal
          title={`Log Dose: ${selectedDose.medicine_name}`}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleRecordDose(selectedDose, 'taken')}
                disabled={actionLoading}
                className="btn-primary"
              >
                Mark as Taken
              </button>
            </>
          }
        >
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Scheduled Time</p>
              <p className="font-bold text-slate-200">
                {formatScheduleTime(selectedDose.scheduled_time)}
              </p>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">Dose Notes / Side Effects</label>
              <textarea
                value={logNotes}
                onChange={e => setLogNotes(e.target.value)}
                placeholder="e.g. Taken with breakfast, felt slight drowsiness..."
                rows={3}
                className="input-field"
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
