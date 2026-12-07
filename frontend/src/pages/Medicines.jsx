import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'
import Modal from '../components/Modal'
import Icon from '../components/Icons'

export default function Medicines() {
  const { activeDependentId } = useAuth()
  const { toast } = useToast()
  const [searchParams] = useSearchParams()
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(() => searchParams.get('q') || '')
  const [formFilter, setFormFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMed, setEditingMed] = useState(null)
  const [deleteMed, setDeleteMed] = useState(null)
  const [refillMed, setRefillMed] = useState(null)
  const [refillAmount, setRefillAmount] = useState(30)
  const [confirmSave, setConfirmSave] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    form: 'tablet',
    instructions: '',
    is_prn: false,
    stock_count: 30,
    low_stock_threshold: 5,
    color: '#2563eb',
    shape: 'round',
    icon: 'pill'
  })

  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setSearch(q)
  }, [searchParams])

  const loadMedicines = useCallback(async () => {
    try {
      setLoading(true)
      const params = {}
      if (activeDependentId) params.dependent_id = activeDependentId
      const res = await api.get('/medicines', { params })
      if (res.data?.success) {
        setMedicines(res.data.data)
      }
    } catch (err) {
      console.error('Failed to load medicines:', err)
      toast.error('Failed to load medicines catalog.')
    } finally {
      setLoading(false)
    }
  }, [activeDependentId, toast])

  useEffect(() => {
    loadMedicines()
  }, [loadMedicines])

  const openAddModal = () => {
    setEditingMed(null)
    setFormData({
      name: '',
      dosage: '',
      form: 'tablet',
      instructions: '',
      is_prn: false,
      stock_count: 30,
      low_stock_threshold: 5,
      color: '#2563eb',
      shape: 'round',
      icon: 'pill'
    })
    setModalOpen(true)
  }

  const openEditModal = (med) => {
    setEditingMed(med)
    setFormData({
      name: med.name,
      dosage: med.dosage,
      form: med.form || 'tablet',
      instructions: med.instructions || '',
      is_prn: med.instructions?.toLowerCase().includes('as-needed') || false,
      stock_count: med.stock_count || 0,
      low_stock_threshold: med.low_stock_threshold || 5,
      color: med.color || '#2563eb',
      shape: med.shape || 'round',
      icon: med.icon || 'pill'
    })
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.name || !formData.name.trim()) {
      toast.warning('Medicine name is required.')
      return
    }
    if (!formData.dosage || !formData.dosage.trim()) {
      toast.warning('Dosage is required.')
      return
    }

    if (!editingMed) {
      const isDuplicate = medicines.some(
        m =>
          m.name.trim().toLowerCase() === formData.name.trim().toLowerCase() &&
          m.dosage.trim().toLowerCase() === formData.dosage.trim().toLowerCase() &&
          (m.form || 'tablet').toLowerCase() === (formData.form || 'tablet').toLowerCase() &&
          (m.color || '').toLowerCase() === (formData.color || '').toLowerCase()
      )

      if (isDuplicate) {
        toast.error('Duplicate medicine! A card with identical name, dosage, form, and color already exists.')
        return
      }
    }

    const payload = {
      ...formData,
      instructions: formData.is_prn && !formData.instructions.toLowerCase().includes('as-needed')
        ? `${formData.instructions ? formData.instructions + ' • ' : ''}Taken as-needed (PRN)`
        : formData.instructions
    }

    setConfirmSave({
      mode: editingMed ? 'edit' : 'create',
      id: editingMed?.id,
      payload
    })
  }

  const executeConfirmedSave = async () => {
    if (!confirmSave) return
    try {
      if (confirmSave.mode === 'edit') {
        await api.put(`/medicines/${confirmSave.id}`, confirmSave.payload)
        toast.success(`Updated ${confirmSave.payload.name} successfully!`)
      } else {
        await api.post('/medicines', {
          ...confirmSave.payload,
          dependent_id: activeDependentId
        })
        toast.success(`Added ${confirmSave.payload.name} to catalog!`)
      }
      setConfirmSave(null)
      setModalOpen(false)
      loadMedicines()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save medicine.'
      toast.error(msg)
    }
  }

  const handleDelete = async () => {
    if (!deleteMed) return
    try {
      await api.delete(`/medicines/${deleteMed.id}`)
      toast.info(`Deleted ${deleteMed.name}.`)
      setDeleteMed(null)
      loadMedicines()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete medicine.'
      toast.error(msg)
    }
  }

  const handleRefill = async () => {
    if (!refillMed) return
    try {
      await api.post(`/medicines/${refillMed.id}/refill`, { amount: refillAmount })
      toast.success(`Refilled ${refillAmount} units of ${refillMed.name}.`)
      setRefillMed(null)
      loadMedicines()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to refill stock.'
      toast.error(msg)
    }
  }

  const filtered = medicines.filter(m => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.dosage.toLowerCase().includes(search.toLowerCase()) ||
      (m.form || '').toLowerCase().includes(search.toLowerCase())
    const matchesForm = formFilter === 'all' || (m.form || 'tablet').toLowerCase() === formFilter
    return matchesSearch && matchesForm
  })

  const featuredMeds = filtered.slice(0, 3)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicines"
        subtitle="Manage your medicine list, stock counts, and dosage specifications."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={formFilter}
              onChange={e => setFormFilter(e.target.value)}
              className="rounded-xl border border-slate-800 bg-[#111A2C] px-3 py-2.5 text-xs font-semibold text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All Types</option>
              <option value="tablet">Tablet</option>
              <option value="capsule">Capsule</option>
              <option value="syrup">Syrup / Liquid</option>
              <option value="powder">Powder</option>
              <option value="injection">Injection</option>
              <option value="inhaler">Inhaler</option>
              <option value="drops">Drops</option>
              <option value="patch">Patch</option>
            </select>
            <button type="button" onClick={openAddModal} className="btn-primary">
              + Add Medicine
            </button>
          </div>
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
            placeholder="Search by medicine name, dosage, or form..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading medicines..." />
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">
          <Icon name="pill" className="w-8 h-8 text-slate-500 block mx-auto mb-2" />
          <p className="text-base font-semibold text-slate-500">No medicines found</p>
          <p className="text-xs mt-1">Add your prescriptions to start tracking your medication.</p>
        </div>
      ) : (
        <>
          {/* Featured Highlight Cards (Top 3) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredMeds.map(med => {
              const isLowStock = med.stock_count <= med.low_stock_threshold
              const isPrn = med.instructions?.toLowerCase().includes('as-needed') || med.instructions?.toLowerCase().includes('prn')

              return (
                <div
                  key={`card-${med.id}`}
                  className="card p-5 border border-slate-800 hover:shadow-md transition-all flex items-center gap-4"
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-sm flex-shrink-0"
                    style={{ backgroundColor: med.color || '#2563EB' }}
                  >
                    <Icon name="pill" className="w-7 h-7" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-slate-100 text-base truncate">{med.name}</h3>
                      {isPrn && (
                        <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300">
                          PRN
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 capitalize font-medium mt-0.5">
                      {med.dosage} • {med.form || 'Tablet'}
                    </p>
                    <div className="mt-2">
                      <StatusBadge
                        status={isLowStock ? 'low_stock' : 'active'}
                        label={isLowStock ? `Low Stock (${med.stock_count})` : 'Active'}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Structured Medicine Table */}
          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/70">
                  <tr>
                    <th className="px-6 py-3.5">Medicine Name</th>
                    <th className="px-6 py-3.5">Dosage</th>
                    <th className="px-6 py-3.5">Type</th>
                    <th className="px-6 py-3.5">Instructions</th>
                    <th className="px-6 py-3.5">Stock</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filtered.map(med => {
                    const isLowStock = med.stock_count <= med.low_stock_threshold
                    const isPrn = med.instructions?.toLowerCase().includes('as-needed') || med.instructions?.toLowerCase().includes('prn')

                    return (
                      <tr key={med.id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: med.color || '#2563EB' }}
                            />
                            <span className="font-bold text-slate-100">{med.name}</span>
                            {isPrn && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300">
                                PRN
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-300 font-medium">{med.dosage}</td>
                        <td className="px-6 py-4 text-slate-500 capitalize">{med.form || 'Tablet'}</td>
                        <td className="px-6 py-4 text-xs text-slate-400 max-w-xs truncate">
                          {med.instructions || 'As directed'}
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-slate-200">{med.stock_count}</td>
                        <td className="px-6 py-4">
                          <StatusBadge
                            status={isLowStock ? 'low_stock' : 'active'}
                            label={isLowStock ? 'Low Stock' : 'Active'}
                          />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => { setRefillMed(med); setRefillAmount(30) }}
                              className="px-2.5 py-1 text-xs font-bold text-blue-300 bg-blue-500/10 rounded-lg hover:bg-blue-500/15 transition-colors"
                              title="Refill stock"
                            >
                              + Refill
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(med)}
                              className="p-1.5 rounded-lg text-blue-400 hover:bg-blue-500/10 transition-colors"
                              title="Edit medicine"
                              aria-label={`Edit ${med.name}`}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteMed(med)}
                              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
                              title="Delete medicine"
                              aria-label={`Delete ${med.name}`}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Add / Edit Medicine Modal */}
      {modalOpen && (
        <Modal
          title={editingMed ? 'Edit Medicine' : 'Add New Medicine'}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleSubmit} className="btn-primary">
                {editingMed ? 'Save Changes' : 'Add Medicine'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Medicine Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Amoxicillin, Paracetamol, Loperamide"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Dosage *</label>
                <input
                  type="text"
                  required
                  value={formData.dosage}
                  onChange={e => setFormData({ ...formData, dosage: e.target.value })}
                  placeholder="e.g. 500mg, 10ml, 1 sachet"
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Form</label>
                <select
                  value={formData.form}
                  onChange={e => setFormData({ ...formData, form: e.target.value })}
                  className="input-field"
                >
                  <option value="tablet">Tablet</option>
                  <option value="capsule">Capsule</option>
                  <option value="syrup">Syrup / Liquid</option>
                  <option value="powder">Powder</option>
                  <option value="injection">Injection</option>
                  <option value="inhaler">Inhaler</option>
                  <option value="drops">Drops</option>
                  <option value="patch">Patch</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Instructions / Meal Relation</label>
              <input
                type="text"
                value={formData.instructions}
                onChange={e => setFormData({ ...formData, instructions: e.target.value })}
                placeholder="e.g. Take with a glass of water after meals"
                className="input-field"
              />
            </div>

            <div className="p-3 bg-slate-800/50 border border-slate-800 rounded-xl flex items-start gap-3">
              <input
                type="checkbox"
                id="is_prn_checkbox"
                checked={formData.is_prn}
                onChange={e => setFormData({ ...formData, is_prn: e.target.checked })}
                className="mt-0.5 rounded text-blue-400 focus:ring-blue-500 w-4 h-4 cursor-pointer"
              />
              <label htmlFor="is_prn_checkbox" className="text-xs text-slate-300 cursor-pointer">
                <span className="font-bold text-slate-100 block">As-Needed Medication (PRN)</span>
                <span className="text-slate-400">
                  Allow taking this medication as needed without mandatory reminder schedules.
                </span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Initial Stock Count</label>
                <input
                  type="number"
                  min="0"
                  value={formData.stock_count}
                  onChange={e => setFormData({ ...formData, stock_count: parseInt(e.target.value, 10) || 0 })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Low Stock Alert Threshold</label>
                <input
                  type="number"
                  min="1"
                  value={formData.low_stock_threshold}
                  onChange={e => setFormData({ ...formData, low_stock_threshold: parseInt(e.target.value, 10) || 1 })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Tag Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.color}
                  onChange={e => setFormData({ ...formData, color: e.target.value })}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-slate-800"
                />
                <span className="text-xs font-mono text-slate-500">{formData.color}</span>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Refill Modal */}
      {refillMed && (
        <Modal
          title={`Refill Stock: ${refillMed.name}`}
          onClose={() => setRefillMed(null)}
          footer={
            <>
              <button type="button" onClick={() => setRefillMed(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleRefill} className="btn-primary">
                Add to Inventory
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              Current stock: <strong className="font-bold text-slate-100">{refillMed.stock_count} units</strong>
            </p>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Units to Add</label>
              <input
                type="number"
                min="1"
                value={refillAmount}
                onChange={e => setRefillAmount(parseInt(e.target.value, 10) || 1)}
                className="input-field"
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteMed && (
        <Modal
          title="Confirm Delete"
          onClose={() => setDeleteMed(null)}
          footer={
            <>
              <button type="button" onClick={() => setDeleteMed(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleDelete} className="btn-danger">
                Delete Medicine
              </button>
            </>
          }
        >
          <p className="text-sm text-slate-500">
            Are you sure you want to delete <strong className="text-slate-100">{deleteMed.name}</strong>?
            This will also delete associated routines and history logs.
          </p>
        </Modal>
      )}

      {/* Save Confirmation Modal */}
      {confirmSave && (
        <Modal
          title={confirmSave.mode === 'create' ? 'Confirm New Medicine' : 'Confirm Medicine Changes'}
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
            Are you sure you want to {confirmSave.mode === 'create' ? 'add' : 'update'}{' '}
            <strong className="text-slate-100">{confirmSave.payload.name}</strong> ({confirmSave.payload.dosage})?
          </p>
        </Modal>
      )}
    </div>
  )
}
