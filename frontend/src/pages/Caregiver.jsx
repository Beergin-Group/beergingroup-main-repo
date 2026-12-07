import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatDateTime } from './DoseLogs'
import api from '../services/api'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import Modal from '../components/Modal'
import Icon from '../components/Icons'

function DependentFormFields({ formData, setFormData, onSubmit }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="text-xs font-bold text-slate-300 block mb-1">Full Name *</label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g. Grandma Elena Santos"
          className="input-field"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold text-slate-300 block mb-1">Relationship</label>
          <select
            value={formData.relationship}
            onChange={e => setFormData({ ...formData, relationship: e.target.value })}
            className="input-field"
          >
            <option value="Parent">Parent</option>
            <option value="Child">Child</option>
            <option value="Spouse">Spouse</option>
            <option value="Grandparent">Grandparent</option>
            <option value="Sibling">Sibling</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-300 block mb-1">Age</label>
          <input
            type="number"
            min="0"
            max="130"
            value={formData.age}
            onChange={e => setFormData({ ...formData, age: e.target.value })}
            placeholder="e.g. 72"
            className="input-field"
          />
        </div>
      </div>

      {formData.relationship === 'Other' && (
        <div>
          <label className="text-xs font-bold text-slate-300 block mb-1">Specify Relationship *</label>
          <input
            type="text"
            required
            value={formData.custom_relationship}
            onChange={e => setFormData({ ...formData, custom_relationship: e.target.value })}
            placeholder="e.g. Guardian, Neighbor, Foster Child, Cousin"
            className="input-field"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold text-slate-300 block mb-1">Email / Gmail Address</label>
          <input
            type="email"
            value={formData.email}
            onChange={e => setFormData({ ...formData, email: e.target.value })}
            placeholder="dependent@example.com"
            className="input-field"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-300 block mb-1">Date of Birth</label>
          <input
            type="date"
            value={formData.date_of_birth}
            onChange={e => setFormData({ ...formData, date_of_birth: e.target.value })}
            className="input-field font-mono text-xs"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-300 block mb-1">Address / Residence</label>
        <input
          type="text"
          value={formData.address}
          onChange={e => setFormData({ ...formData, address: e.target.value })}
          placeholder="e.g. 123 Rizal St., Cebu City"
          className="input-field"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-300 block mb-1">Emergency Contact Phone</label>
        <input
          type="tel"
          value={formData.emergency_contact}
          onChange={e => setFormData({ ...formData, emergency_contact: e.target.value })}
          placeholder="+63 9XX XXX XXXX"
          className="input-field"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-300 block mb-1">Medical Notes & Conditions</label>
        <textarea
          value={formData.notes}
          onChange={e => setFormData({ ...formData, notes: e.target.value })}
          placeholder="e.g. Hypertension, penicillin allergy, requires walking assistance"
          rows={2}
          className="input-field"
        />
      </div>
    </form>
  )
}

export default function Caregiver() {
  const { dependents, refreshDependents, activeDependentId, setActiveDependentId } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [recentActivity, setRecentActivity] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingDep, setEditingDep] = useState(null)
  const [deleteDep, setDeleteDep] = useState(null)
  const [confirmSave, setConfirmSave] = useState(null)
  const [search, setSearch] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    relationship: 'Parent',
    custom_relationship: '',
    email: '',
    age: '',
    address: '',
    date_of_birth: '',
    emergency_contact: '',
    notes: ''
  })

  const loadRecentActivity = useCallback(async () => {
    try {
      const params = {}
      if (activeDependentId) params.dependent_id = activeDependentId
      const res = await api.get('/dose-logs/history', { params })
      if (res.data?.success) {
        setRecentActivity((res.data.data || []).slice(0, 6))
      }
    } catch (_) {
      // non-blocking activity panel
    }
  }, [activeDependentId])

  useEffect(() => {
    loadRecentActivity()
  }, [loadRecentActivity])

  const openAddModal = () => {
    setFormData({
      name: '',
      relationship: 'Parent',
      custom_relationship: '',
      email: '',
      age: '',
      address: '',
      date_of_birth: '',
      emergency_contact: '',
      notes: ''
    })
    setModalOpen(true)
  }

  const openEditModal = (dep) => {
    setEditingDep(dep)
    const isStandardRel = ['Parent', 'Child', 'Spouse', 'Grandparent', 'Sibling'].includes(dep.relationship)

    setFormData({
      name: dep.name || '',
      relationship: isStandardRel ? dep.relationship : 'Other',
      custom_relationship: isStandardRel ? (dep.custom_relationship || '') : dep.relationship,
      email: dep.email || '',
      age: dep.age ? String(dep.age) : '',
      address: dep.address || '',
      date_of_birth: dep.date_of_birth || '',
      emergency_contact: dep.emergency_contact || '',
      notes: dep.notes || ''
    })
    setEditModalOpen(true)
  }

  const buildPayload = () => {
    const finalRelationship =
      formData.relationship === 'Other' && formData.custom_relationship.trim()
        ? formData.custom_relationship.trim()
        : formData.relationship

    return {
      ...formData,
      relationship: finalRelationship,
      age: formData.age ? parseInt(formData.age, 10) : null
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.name || !formData.name.trim()) {
      toast.warning('Dependent name is required.')
      return
    }
    setConfirmSave({ mode: 'create', payload: buildPayload() })
  }

  const handleUpdate = (e) => {
    e.preventDefault()
    if (!editingDep) return
    if (!formData.name || !formData.name.trim()) {
      toast.warning('Dependent name is required.')
      return
    }
    setConfirmSave({ mode: 'edit', id: editingDep.id, payload: buildPayload() })
  }

  const executeConfirmedSave = async () => {
    if (!confirmSave) return
    try {
      setLoading(true)
      if (confirmSave.mode === 'create') {
        await api.post('/caregiver/dependents', confirmSave.payload)
        toast.success(`Added ${confirmSave.payload.name} to dependents!`)
        setModalOpen(false)
      } else {
        await api.put(`/caregiver/dependents/${confirmSave.id}`, confirmSave.payload)
        toast.success(`Updated ${confirmSave.payload.name}'s profile!`)
        setEditModalOpen(false)
        setEditingDep(null)
      }
      setConfirmSave(null)
      await refreshDependents()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save dependent.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteDep) return
    try {
      await api.delete(`/caregiver/dependents/${deleteDep.id}`)
      if (activeDependentId === deleteDep.id) {
        setActiveDependentId(null)
      }
      toast.info(`Removed ${deleteDep.name}.`)
      setDeleteDep(null)
      await refreshDependents()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to remove dependent.'
      toast.error(msg)
    }
  }

  const handleSwitchProfile = (depId, depName) => {
    if (activeDependentId === depId) {
      setActiveDependentId(null)
      toast.info('Switched back to your personal profile.')
    } else {
      setActiveDependentId(depId)
      toast.success(`Switched proxy view to ${depName}.`)
    }
  }

  const filteredDependents = dependents.filter(d =>
    (d.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (d.emergency_contact || '').toLowerCase().includes(search.toLowerCase()) ||
    (d.relationship || '').toLowerCase().includes(search.toLowerCase()) ||
    (d.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (d.address || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Caregiver Hub"
        subtitle="Manage your dependents and monitor their medication health in real time."
        actions={
          <button type="button" onClick={openAddModal} className="btn-primary">
            + Add Dependent
          </button>
        }
      />

      {/* Search Bar */}
      <div className="card p-3.5">
        <div className="relative">
          <svg
            className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search dependents by name, relationship, email, phone, or address..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Connected Dependents */}
        <div className="xl:col-span-7 space-y-4">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-slate-100">
                Connected Dependents ({filteredDependents.length})
              </h2>
              {activeDependentId && (
                <button
                  type="button"
                  onClick={() => setActiveDependentId(null)}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300"
                >
                  Exit Proxy Mode
                </button>
              )}
            </div>

            {loading ? (
              <Spinner label="Updating profiles..." />
            ) : filteredDependents.length === 0 ? (
              <div className="py-10 text-center text-slate-500">
                <Icon name="users" className="w-8 h-8 text-slate-500 block mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-500">No dependents match your search</p>
                <p className="text-xs mt-1">Add family members or dependents to manage their prescriptions.</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredDependents.map(dep => {
                  const isSelected = activeDependentId === dep.id
                  const initial = dep.name ? dep.name.trim()[0].toUpperCase() : 'D'

                  return (
                    <div
                      key={dep.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/10'
                          : 'border-slate-800 bg-slate-800/50 hover:bg-[#1a2742]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-sky-400 text-white font-extrabold flex items-center justify-center text-sm shadow-sm flex-shrink-0">
                            {initial}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-extrabold text-slate-100 text-base truncate">{dep.name}</h3>
                            <p className="text-xs text-slate-400 font-medium">{dep.relationship}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                            {isSelected ? 'Active Proxy' : 'Connected'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSwitchProfile(dep.id, dep.name)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                              isSelected
                                ? 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                                : 'bg-blue-600 text-white hover:bg-blue-500'
                            }`}
                          >
                            {isSelected ? 'Exit Proxy' : 'Switch to Profile'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(dep)}
                            className="px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 rounded-lg border border-slate-800 bg-[#111A2C]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteDep(dep)}
                            className="px-2.5 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 rounded-lg"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      {(dep.email || dep.age || dep.address || dep.emergency_contact || dep.notes) && (
                        <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-400">
                          {dep.email && <p>Email: <strong className="text-slate-300 font-mono">{dep.email}</strong></p>}
                          {dep.age && <p>Age: <strong className="text-slate-300">{dep.age} yrs</strong></p>}
                          {dep.emergency_contact && <p>Emergency: <strong className="text-slate-300">{dep.emergency_contact}</strong></p>}
                          {dep.address && <p>Address: <strong className="text-slate-300">{dep.address}</strong></p>}
                          {dep.notes && (
                            <p className="sm:col-span-2 italic text-slate-500 mt-1">"{dep.notes}"</p>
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

        {/* Right: Recent Activity Feed */}
        <div className="xl:col-span-5 card p-6">
          <h2 className="text-base font-extrabold text-slate-100 mb-4">Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No recent medication logs recorded yet.
            </div>
          ) : (
            <div className="space-y-3.5">
              {recentActivity.map(item => {
                const isTaken = item.status === 'taken'
                const isSkipped = item.status === 'skipped'
                return (
                  <div key={item.id} className="flex items-start gap-3 pb-3 border-b border-slate-800/70 last:border-b-0 last:pb-0">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isTaken
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : isSkipped
                          ? 'bg-rose-500/10 text-rose-400'
                          : 'bg-blue-500/10 text-blue-400'
                      }`}
                    >
                      <Icon
                        name={isTaken ? 'check' : isSkipped ? 'x' : 'clock'}
                        className="w-4 h-4"
                        strokeWidth={2.4}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-100 truncate">
                        {item.medicine_name} ({item.dosage})
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Marked as <span className="capitalize font-semibold">{item.status}</span>
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">
                      {formatDateTime(item.recorded_at || item.scheduled_time).split('·')[1]?.trim() || ''}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add Dependent Modal */}
      {modalOpen && (
        <Modal
          title="Add Family Member / Dependent"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleSubmit} className="btn-primary">
                Save Dependent
              </button>
            </>
          }
        >
          <DependentFormFields formData={formData} setFormData={setFormData} onSubmit={handleSubmit} />
        </Modal>
      )}

      {/* Edit Dependent Modal */}
      {editModalOpen && editingDep && (
        <Modal
          title={`Edit Profile: ${editingDep.name}`}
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
          <DependentFormFields formData={formData} setFormData={setFormData} onSubmit={handleUpdate} />
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteDep && (
        <Modal
          title="Confirm Removal"
          onClose={() => setDeleteDep(null)}
          footer={
            <>
              <button type="button" onClick={() => setDeleteDep(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleDelete} className="btn-danger">
                Remove Dependent
              </button>
            </>
          }
        >
          <p className="text-sm text-slate-500">
            Are you sure you want to remove <strong className="text-slate-100">{deleteDep.name}</strong>?
            Their profile and linked medication schedules will be detached.
          </p>
        </Modal>
      )}

      {/* Save Confirmation Modal */}
      {confirmSave && (
        <Modal
          title={confirmSave.mode === 'create' ? 'Confirm New Dependent' : 'Confirm Dependent Changes'}
          onClose={() => setConfirmSave(null)}
          footer={
            <>
              <button type="button" onClick={() => setConfirmSave(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={executeConfirmedSave} disabled={loading} className="btn-primary">
                Confirm Save
              </button>
            </>
          }
        >
          <p className="text-sm text-slate-300">
            Are you sure you want to {confirmSave.mode === 'create' ? 'add' : 'update'}{' '}
            <strong className="text-slate-100">{confirmSave.payload.name}</strong>?
          </p>
        </Modal>
      )}
    </div>
  )
}
