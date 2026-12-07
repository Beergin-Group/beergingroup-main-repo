import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatScheduleTime, getLocalDateStr } from './Dashboard'
import api from '../services/api'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'
import Modal from '../components/Modal'
import Icon from '../components/Icons'

export default function Schedules() {
  const { activeDependentId } = useAuth()
  const { toast } = useToast()
  const [schedules, setSchedules] = useState([])
  const [medicines, setMedicines] = useState([])
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateStr())
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [dayDoses, setDayDoses] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState(null)
  const [deleteSchedule, setDeleteSchedule] = useState(null)
  const [confirmSave, setConfirmSave] = useState(null) // { mode: 'create' | 'edit', payload }

  const [formData, setFormData] = useState({
    medicine_id: '',
    frequency_type: 'daily',
    frequency_value: '1',
    dose_times: ['08:00'],
    meal_timing: 'after_meal',
    start_date: getLocalDateStr(),
    end_date: ''
  })

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const params = {}
      if (activeDependentId) params.dependent_id = activeDependentId
      const [schedRes, medRes, dayRes] = await Promise.all([
        api.get('/schedules', { params }),
        api.get('/medicines', { params }),
        api.get('/dose-logs/today', { params: { ...params, date: selectedDate } })
      ])
      if (schedRes.data?.success) setSchedules(schedRes.data.data || [])
      if (medRes.data?.success) setMedicines(medRes.data.data || [])
      if (dayRes.data?.success) setDayDoses(dayRes.data.data || [])
    } catch (err) {
      console.error('Failed to load schedules:', err)
      toast.error('Failed to retrieve medication routines.')
    } finally {
      setLoading(false)
    }
  }, [activeDependentId, selectedDate, toast])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openAddModal = () => {
    setFormData({
      medicine_id: medicines.length > 0 ? medicines[0].id : '',
      frequency_type: 'daily',
      frequency_value: '1',
      dose_times: ['08:00'],
      meal_timing: 'after_meal',
      start_date: selectedDate || getLocalDateStr(),
      end_date: ''
    })
    setModalOpen(true)
  }

  const openEditModal = (sched) => {
    setEditingSchedule(sched)
    const times = Array.isArray(sched.dose_times)
      ? sched.dose_times
      : typeof sched.dose_times === 'string'
      ? JSON.parse(sched.dose_times || '[]')
      : ['08:00']

    setFormData({
      medicine_id: sched.medicine_id,
      frequency_type: sched.frequency_type || 'daily',
      frequency_value: sched.frequency_value || '1',
      dose_times: times.length > 0 ? times : ['08:00'],
      meal_timing: sched.meal_timing || 'after_meal',
      start_date: sched.start_date || getLocalDateStr(),
      end_date: sched.end_date || ''
    })
    setEditModalOpen(true)
  }

  const handleAddTime = () => {
    setFormData({
      ...formData,
      dose_times: [...formData.dose_times, '12:00']
    })
  }

  const handleRemoveTime = (index) => {
    setFormData({
      ...formData,
      dose_times: formData.dose_times.filter((_, i) => i !== index)
    })
  }

  const handleTimeChange = (index, value) => {
    const updated = [...formData.dose_times]
    updated[index] = value
    setFormData({ ...formData, dose_times: updated })
  }

  const handleStartDateChange = (newStartDate) => {
    setFormData(prev => {
      const nextEnd = prev.end_date && newStartDate && prev.end_date < newStartDate
        ? newStartDate
        : prev.end_date
      return { ...prev, start_date: newStartDate, end_date: nextEnd }
    })
  }

  const handleEndDateChange = (newEndDate) => {
    if (newEndDate && formData.start_date && newEndDate < formData.start_date) {
      toast.warning('End date cannot be earlier than start date.')
      setFormData(prev => ({ ...prev, end_date: prev.start_date }))
      return
    }
    setFormData(prev => ({ ...prev, end_date: newEndDate }))
  }

  const validateScheduleForm = () => {
    if (!formData.medicine_id) {
      toast.warning('Please select a medicine.')
      return false
    }
    if (!formData.start_date) {
      toast.warning('Start date is required.')
      return false
    }
    if (formData.end_date && formData.end_date < formData.start_date) {
      toast.warning('End date cannot be earlier than start date.')
      return false
    }
    if (formData.frequency_type !== 'as_needed' && (!formData.dose_times || formData.dose_times.length === 0 || formData.dose_times.some(t => !t))) {
      toast.warning('At least one valid dose time is required.')
      return false
    }
    return true
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validateScheduleForm()) return
    setConfirmSave({ mode: 'create', payload: { ...formData, dependent_id: activeDependentId } })
  }

  const handleUpdate = (e) => {
    e.preventDefault()
    if (!editingSchedule || !validateScheduleForm()) return
    setConfirmSave({ mode: 'edit', id: editingSchedule.id, payload: { ...formData, dependent_id: activeDependentId } })
  }

  const executeConfirmedSave = async () => {
    if (!confirmSave) return
    try {
      if (confirmSave.mode === 'create') {
        await api.post('/schedules', confirmSave.payload)
        toast.success('Medication routine created successfully!')
        setModalOpen(false)
      } else {
        await api.put(`/schedules/${confirmSave.id}`, confirmSave.payload)
        toast.success('Schedule updated successfully!')
        setEditModalOpen(false)
        setEditingSchedule(null)
      }
      setConfirmSave(null)
      loadData()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save schedule.'
      toast.error(msg)
    }
  }

  const handleDelete = async () => {
    if (!deleteSchedule) return
    try {
      await api.delete(`/schedules/${deleteSchedule.id}`)
      toast.info('Schedule removed.')
      setDeleteSchedule(null)
      loadData()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete schedule.'
      toast.error(msg)
    }
  }

  // Group schedules by medicine
  const groupedSchedules = Object.values(
    schedules.reduce((acc, sched) => {
      const key = sched.medicine_id || sched.medicine_name || sched.id
      if (!acc[key]) {
        acc[key] = {
          medicine_id: sched.medicine_id,
          medicine_name: sched.medicine_name,
          dosage: sched.dosage,
          form: sched.form,
          color: sched.color || '#2563EB',
          items: []
        }
      }
      acc[key].items.push(sched)
      return acc
    }, {})
  )

  // Calendar grid helper
  const year = calendarMonth.getFullYear()
  const month = calendarMonth.getMonth()
  const firstDayOfWeek = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const todayStr = getLocalDateStr()
  const monthLabel = calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const calendarCells = []
  for (let i = 0; i < firstDayOfWeek; i++) calendarCells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    calendarCells.push({ day: d, dateStr })
  }

  const isDateScheduled = (dateStr) => {
    return schedules.some((s) => {
      if (!s.is_active) return false
      if (s.start_date && dateStr < s.start_date) return false
      if (s.end_date && dateStr > s.end_date) return false

      // Handle weekly schedules - only show on the same day of week as start_date
      if (s.frequency_type === 'weekly') {
        const startDay = new Date(`${s.start_date}T00:00:00`).getDay()
        const targetDay = new Date(dateStr).getDay()
        if (startDay !== targetDay) return false
      }

      // Handle specific_days schedules
      if (s.frequency_type === 'specific_days') {
        try {
          const allowedDays = JSON.parse(s.frequency_value)
          const targetDay = new Date(dateStr).getDay()
          if (Array.isArray(allowedDays) && !allowedDays.includes(targetDay)) return false
        } catch (e) {
          // fallback
        }
      }

      return true
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedules"
        subtitle="View and manage your medication schedule, daily slots, and meal relations."
        actions={
          <button type="button" onClick={openAddModal} className="btn-primary">
            + Add Schedule
          </button>
        }
      />

      {loading ? (
        <Spinner label="Loading routines..." />
      ) : (
        <>
          {/* Top Split Section: Monthly Calendar (Left) + Selected Date Doses (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Monthly Calendar Card */}
            <div className="lg:col-span-5 card p-6">
              <div className="flex items-center justify-between mb-5">
                <button
                  type="button"
                  onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
                  className="w-8 h-8 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-500 font-bold"
                  aria-label="Previous month"
                >
                  ‹
                </button>
                <h2 className="text-sm font-extrabold text-slate-100">{monthLabel}</h2>
                <button
                  type="button"
                  onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
                  className="w-8 h-8 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-500 font-bold"
                  aria-label="Next month"
                >
                  ›
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-500 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="py-1">{day}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 text-center">
                {calendarCells.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} className="h-9" />
                  const isSelected = cell.dateStr === selectedDate
                  const isToday = cell.dateStr === todayStr
                  const hasSched = isDateScheduled(cell.dateStr)

                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => setSelectedDate(cell.dateStr)}
                      className={`h-9 rounded-full flex flex-col items-center justify-center text-xs font-bold transition-all relative ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                          : isToday
                          ? 'bg-blue-500/10 text-blue-300 border border-blue-500/30'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span>{cell.day}</span>
                      {hasSched && (
                        <span
                          className={`w-1 h-1 rounded-full absolute bottom-1 ${
                            isSelected ? 'bg-[#111A2C]' : 'bg-blue-500'
                          }`}
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Upcoming / Selected Date Doses Card */}
            <div className="lg:col-span-7 card p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-extrabold text-slate-100">
                    {selectedDate === todayStr ? 'Upcoming Schedules (Today)' : `Schedule for ${selectedDate}`}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{dayDoses.length} dose slots for selected date</p>
                </div>
                {selectedDate !== todayStr && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(todayStr)}
                    className="text-xs font-bold text-blue-400 hover:text-blue-300"
                  >
                    Jump to Today
                  </button>
                )}
              </div>

              {dayDoses.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-8 text-center text-slate-500">
                  <Icon name="calendar" className="w-8 h-8 text-slate-500 mb-2" />
                  <p className="text-sm font-semibold text-slate-400">No doses scheduled on {selectedDate}</p>
                  <p className="text-xs mt-1">Select another date or click + Add Schedule to create a routine.</p>
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-72 pr-1">
                  {dayDoses.map((d, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl border border-slate-800/70 bg-slate-800/50 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm flex-shrink-0"
                          style={{ backgroundColor: d.color || '#2563EB' }}
                        >
                          <Icon name="pill" className="w-5 h-5" strokeWidth={1.8} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-100 text-sm truncate">{d.medicine_name}</h3>
                          <p className="text-xs text-slate-400 capitalize">
                            {formatScheduleTime(d.scheduled_time)} • {d.dosage} ({d.form || 'Tablet'})
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={d.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Configured Medication Routines (Full CRUD Cards) */}
          <div className="space-y-4">
            <h2 className="text-base font-extrabold text-slate-100">Configured Medication Routines</h2>

            {groupedSchedules.length === 0 ? (
              <div className="card p-10 text-center text-slate-500">
                <Icon name="clock" className="w-8 h-8 text-slate-500 block mx-auto mb-2" />
                <p className="text-base font-semibold text-slate-400">No schedules created yet</p>
                <p className="text-xs mt-1">Define your daily medication schedule to receive reminders.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {groupedSchedules.map(group => (
                  <div
                    key={group.medicine_id || group.medicine_name}
                    className="card p-6 border border-slate-800 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 border-b border-slate-800/70 pb-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm"
                            style={{ backgroundColor: group.color }}
                          >
                            <Icon name="pill" className="w-5 h-5" strokeWidth={1.8} />
                          </div>
                          <div>
                            <h3 className="font-extrabold text-slate-100 text-lg">{group.medicine_name}</h3>
                            <p className="text-xs text-slate-400 font-medium capitalize">{group.dosage} • {group.form || 'Tablet'}</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-300">
                          {group.items.length} {group.items.length === 1 ? 'Routine' : 'Routines'}
                        </span>
                      </div>

                      <div className="mt-4 space-y-4">
                        {group.items.map((sched, idx) => {
                          const times = Array.isArray(sched.dose_times)
                            ? sched.dose_times
                            : typeof sched.dose_times === 'string'
                            ? JSON.parse(sched.dose_times || '[]')
                            : []

                          return (
                            <div
                              key={sched.id}
                              className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                                  Routine #{idx + 1} ({sched.frequency_type})
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(sched)}
                                    className="px-2.5 py-1 text-xs font-semibold text-blue-300 bg-[#111A2C] border border-blue-500/30 rounded-lg hover:bg-blue-500/10 transition-colors"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteSchedule(sched)}
                                    className="px-2.5 py-1 text-xs font-semibold text-rose-400 bg-[#111A2C] border border-rose-500/30 rounded-lg hover:bg-rose-500/10 transition-colors"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>

                              <div>
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                  Dose Reminder Slots
                                </label>
                                {times.length === 0 ? (
                                  <span className="text-xs italic text-slate-500 font-medium">
                                    PRN / As-needed (No fixed time slots)
                                  </span>
                                ) : (
                                  <div className="flex flex-wrap gap-2">
                                    {times.map((t, i) => (
                                      <span
                                        key={i}
                                        className="px-2.5 py-1 rounded-lg bg-[#111A2C] border border-slate-800 font-mono text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
                                      >
                                        <Icon name="clock" className="w-3 h-3 text-blue-400" /> {formatScheduleTime(t)}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 pt-2 border-t border-slate-800">
                                <div>
                                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Meal Relation</span>
                                  <span className="font-semibold text-slate-300 capitalize">
                                    {sched.meal_timing ? sched.meal_timing.replace('_', ' ') : 'None'}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Effective Date</span>
                                  <span className="font-mono text-slate-300">
                                    {sched.start_date} {sched.end_date ? `to ${sched.end_date}` : '(Ongoing)'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Add Schedule Modal */}
      {modalOpen && (
        <Modal
          title="Create Medication Routine"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleSubmit} className="btn-primary">
                Save Routine
              </button>
            </>
          }
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Select Medicine *</label>
              <select
                required
                value={formData.medicine_id}
                onChange={e => setFormData({ ...formData, medicine_id: e.target.value })}
                className="input-field"
              >
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.dosage} ({m.form || 'tablet'} · Stock: {m.stock_count ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Frequency</label>
                <select
                  value={formData.frequency_type}
                  onChange={e => setFormData({ ...formData, frequency_type: e.target.value })}
                  className="input-field"
                >
                  <option value="daily">Every Day</option>
                  <option value="weekly">Weekly</option>
                  <option value="as_needed">As-Needed (PRN)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Meal Relation</label>
                <select
                  value={formData.meal_timing}
                  onChange={e => setFormData({ ...formData, meal_timing: e.target.value })}
                  className="input-field"
                >
                  <option value="before_meal">Before Meal</option>
                  <option value="after_meal">After Meal</option>
                  <option value="with_meal">With Meal</option>
                  <option value="empty_stomach">Empty Stomach</option>
                  <option value="no_food_relation">No Food Relation</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-300 block">
                  Dose Reminder Times {formData.frequency_type === 'as_needed' ? '(Optional for PRN)' : '*'}
                </label>
                <button
                  type="button"
                  onClick={handleAddTime}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300"
                >
                  + Add Time Slot
                </button>
              </div>

              {formData.dose_times.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No specific reminder slots set. (As-needed medication)</p>
              ) : (
                <div className="space-y-2">
                  {formData.dose_times.map((t, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="time"
                        value={t}
                        onChange={e => handleTimeChange(idx, e.target.value)}
                        className="input-field font-mono"
                        required={formData.frequency_type !== 'as_needed'}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveTime(idx)}
                        className="w-8 h-8 rounded-lg text-rose-400 hover:bg-rose-500/10 flex items-center justify-center"
                        >
                          <Icon name="x" className="w-4 h-4" strokeWidth={2.2} />
                        </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Start Date *</label>
                <input
                  type="date"
                  required
                  value={formData.start_date}
                  onChange={e => handleStartDateChange(e.target.value)}
                  className="input-field font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">End Date (Optional)</label>
                <input
                  type="date"
                  min={formData.start_date || undefined}
                  value={formData.end_date}
                  onChange={e => handleEndDateChange(e.target.value)}
                  className="input-field font-mono text-xs"
                />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Schedule Modal */}
      {editModalOpen && editingSchedule && (
        <Modal
          title={`Edit Routine: ${editingSchedule.medicine_name}`}
          onClose={() => setEditModalOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setEditModalOpen(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleUpdate} className="btn-primary">
                Save Changes
              </button>
            </>
          }
        >
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Frequency</label>
                <select
                  value={formData.frequency_type}
                  onChange={e => setFormData({ ...formData, frequency_type: e.target.value })}
                  className="input-field"
                >
                  <option value="daily">Every Day</option>
                  <option value="weekly">Weekly</option>
                  <option value="as_needed">As-Needed (PRN)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Meal Relation</label>
                <select
                  value={formData.meal_timing}
                  onChange={e => setFormData({ ...formData, meal_timing: e.target.value })}
                  className="input-field"
                >
                  <option value="before_meal">Before Meal</option>
                  <option value="after_meal">After Meal</option>
                  <option value="with_meal">With Meal</option>
                  <option value="empty_stomach">Empty Stomach</option>
                  <option value="no_food_relation">No Food Relation</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-300 block">Dose Reminder Times</label>
                <button
                  type="button"
                  onClick={handleAddTime}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300"
                >
                  + Add Time Slot
                </button>
              </div>

              {formData.dose_times.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No specific reminder slots set. (As-needed medication)</p>
              ) : (
                <div className="space-y-2">
                  {formData.dose_times.map((t, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="time"
                        value={t}
                        onChange={e => handleTimeChange(idx, e.target.value)}
                        className="input-field font-mono"
                        required={formData.frequency_type !== 'as_needed'}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveTime(idx)}
                        className="w-8 h-8 rounded-lg text-rose-400 hover:bg-rose-500/10 flex items-center justify-center"
                        >
                          <Icon name="x" className="w-4 h-4" strokeWidth={2.2} />
                        </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Start Date *</label>
                <input
                  type="date"
                  required
                  value={formData.start_date}
                  onChange={e => handleStartDateChange(e.target.value)}
                  className="input-field font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">End Date</label>
                <input
                  type="date"
                  min={formData.start_date || undefined}
                  value={formData.end_date}
                  onChange={e => handleEndDateChange(e.target.value)}
                  className="input-field font-mono text-xs"
                />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteSchedule && (
        <Modal
          title="Confirm Delete Routine"
          onClose={() => setDeleteSchedule(null)}
          footer={
            <>
              <button type="button" onClick={() => setDeleteSchedule(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleDelete} className="btn-danger">
                Delete Schedule
              </button>
            </>
          }
        >
          <p className="text-sm text-slate-500">
            Are you sure you want to delete this schedule routine for{' '}
            <strong className="text-slate-100">{deleteSchedule.medicine_name}</strong>?
          </p>
        </Modal>
      )}

      {/* Save Confirmation Modal */}
      {confirmSave && (
        <Modal
          title={confirmSave.mode === 'create' ? 'Confirm New Schedule' : 'Confirm Schedule Changes'}
          onClose={() => setConfirmSave(null)}
          footer={
            <>
              <button type="button" onClick={() => setConfirmSave(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={executeConfirmedSave} className="btn-primary">
                Confirm Save
              </button>
            </>
          }
        >
          <p className="text-sm text-slate-300">
            Are you sure you want to {confirmSave.mode === 'create' ? 'create' : 'update'} this medication schedule?
          </p>
        </Modal>
      )}
    </div>
  )
}
