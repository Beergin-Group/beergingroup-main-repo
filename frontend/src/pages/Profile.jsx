import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useNavigate } from 'react-router-dom'
import { compressAvatarFile } from '../utils/imageUtils'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import Icon from '../components/Icons'

export default function Profile() {
  const { user, logout, updateProfile, changePassword, updateNotificationPrefs, notificationPrefs } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [activeTab, setActiveTab] = useState('personal')
  const [isEditing, setIsEditing] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [savingPrefs, setSavingPrefs] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  // Personal Information state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    avatar_url: user?.avatar_url || null
  })

  // Password Change state
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })

  // Notification Preferences state
  const [prefsForm, setPrefsForm] = useState(notificationPrefs)

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      avatar_url: user?.avatar_url || null
    })
  }, [user])

  useEffect(() => {
    setPrefsForm(notificationPrefs)
  }, [notificationPrefs.alarm_sound, notificationPrefs.browser_notifications, notificationPrefs.low_stock_alerts, notificationPrefs.reminder_lead_minutes])

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await compressAvatarFile(file)
      setProfileForm(prev => ({ ...prev, avatar_url: dataUrl }))
      if (!isEditing) {
        setSavingProfile(true)
        await updateProfile({ avatar_url: dataUrl })
        toast.success('Profile photo updated!')
      } else {
        toast.info('Photo selected. Click Save Changes to apply.')
      }
    } catch (err) {
      toast.error(err.message || 'Failed to upload photo.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!profileForm.name.trim()) {
      toast.error('Full name cannot be empty.')
      return
    }

    try {
      setSavingProfile(true)
      await updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim(),
        avatar_url: profileForm.avatar_url
      })
      toast.success('Profile updated successfully!')
      setIsEditing(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passwordForm.new_password.length < 8 || passwordForm.new_password.length > 15) {
      toast.error('New password must be between 8 and 15 characters.')
      return
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('New password and confirmation do not match.')
      return
    }

    try {
      setSavingPassword(true)
      await changePassword(passwordForm.current_password, passwordForm.new_password)
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' })
      toast.success('Password updated successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password.')
    } finally {
      setSavingPassword(false)
    }
  }

  const handleSavePrefs = async (e) => {
    e.preventDefault()
    try {
      setSavingPrefs(true)
      await updateNotificationPrefs(prefsForm)
      toast.success('Notification preferences saved!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save preferences.')
    } finally {
      setSavingPrefs(false)
    }
  }

  const handleConfirmLogout = () => {
    setShowLogoutModal(false)
    logout()
    navigate('/login')
  }

  const displayAvatar = isEditing ? profileForm.avatar_url : user?.avatar_url

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        subtitle="Manage your account information, security settings, and notification preferences."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Profile Summary Card */}
        <div className="lg:col-span-4 card p-8 flex flex-col items-center text-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          <div className="relative group">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={user?.name || 'Profile'}
                className="w-28 h-28 rounded-full object-cover border-4 border-blue-500/25 shadow-md"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-500/30 to-sky-400/20 border-4 border-slate-800 shadow-md flex items-center justify-center text-4xl font-extrabold text-blue-300">
                {user?.name ? user.name.trim()[0].toUpperCase() : 'U'}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Change profile photo"
              className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-blue-600 text-white shadow-md hover:bg-blue-500 flex items-center justify-center border-2 border-[#111a2c] transition-transform hover:scale-105"
              aria-label="Upload profile photo"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>

          <h2 className="text-xl font-extrabold text-slate-100 mt-4">{user?.name}</h2>
          <span className="inline-block mt-1.5 px-3 py-0.5 rounded-full text-xs font-bold capitalize bg-slate-800 text-slate-300">
            {user?.role || 'Patient'}
          </span>
          <p className="text-xs text-slate-400 mt-2">{user?.email}</p>

          <button
            type="button"
            onClick={() => {
              setActiveTab('personal')
              setIsEditing(true)
            }}
            className="btn-primary w-full mt-6"
          >
            <span className="inline-flex items-center gap-1.5">
              <Icon name="edit" className="w-4 h-4" /> Edit Profile
            </span>
          </button>
        </div>

        {/* Right Tabbed Content Card */}
        <div className="lg:col-span-8 card p-0 overflow-hidden">
          {/* Tabs Bar */}
          <div className="flex border-b border-slate-800/70 px-6 pt-3 gap-6 overflow-x-auto">
            {[
              { id: 'personal', label: 'Personal Information' },
              { id: 'account', label: 'Account Settings' },
              { id: 'notifications', label: 'Notifications' },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3.5 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-7">
            {/* Tab 1: Personal Information */}
            {activeTab === 'personal' && (
              isEditing ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="flex items-center justify-between bg-blue-500/10 border border-blue-500/25 rounded-xl px-4 py-3">
                    <div className="text-xs">
                      <p className="font-bold text-slate-200">Profile Photo</p>
                      <p className="text-slate-400">Upload a square avatar or clear your current photo.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-[#111A2C] border border-blue-500/30 text-xs font-bold text-blue-400 hover:bg-blue-500/10"
                      >
                        Choose Image
                      </button>
                      {profileForm.avatar_url && (
                        <button
                          type="button"
                          onClick={() => setProfileForm(prev => ({ ...prev, avatar_url: null }))}
                          className="px-3 py-1.5 rounded-lg bg-[#111A2C] border border-rose-500/30 text-xs font-bold text-rose-400 hover:bg-rose-500/10"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">Contact Number</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="+63 9XX XXX XXXX"
                      className="input-field"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false)
                        setProfileForm({
                          name: user?.name || '',
                          email: user?.email || '',
                          phone: user?.phone || '',
                          avatar_url: user?.avatar_url || null
                        })
                      }}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button type="submit" disabled={savingProfile} className="btn-primary">
                      {savingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  {[
                    { label: 'Full Name', value: user?.name || '—' },
                    { label: 'Email Address', value: user?.email || '—' },
                    { label: 'Contact Number', value: user?.phone || 'Not provided' },
                    { label: 'Account Role', value: (user?.role || 'Patient').toUpperCase() },
                    { label: 'Member Since', value: user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A' },
                  ].map((row, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2">
                      <span className="sm:col-span-4 text-xs font-bold text-slate-500">{row.label}</span>
                      <div className="sm:col-span-8 bg-slate-800/50 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-200">
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {/* Tab 2: Account Settings */}
            {activeTab === 'account' && (
              <div className="space-y-6">
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-100">Change Password</h3>
                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">Current Password *</label>
                    <input
                      type="password"
                      required
                      value={passwordForm.current_password}
                      onChange={e => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                      className="input-field"
                      placeholder="Enter current password"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">New Password (8-15 chars) *</label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        maxLength={15}
                        value={passwordForm.new_password}
                        onChange={e => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                        className="input-field"
                        placeholder="New password"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">Confirm New Password *</label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        maxLength={15}
                        value={passwordForm.confirm_password}
                        onChange={e => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                        className="input-field"
                        placeholder="Confirm password"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" disabled={savingPassword} className="btn-primary">
                      {savingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>

                <div className="pt-5 border-t border-slate-800/70 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-slate-200">Active Session Token</p>
                    <p className="text-[11px] text-emerald-400 font-mono font-bold mt-0.5">Active JWT Bearer · User #{user?.id}</p>
                  </div>
                  <button type="button" onClick={() => setShowLogoutModal(true)} className="btn-danger">
                    Log Out Now
                  </button>
                </div>
              </div>
            )}

            {/* Tab 3: Notifications */}
            {activeTab === 'notifications' && (
              <form onSubmit={handleSavePrefs} className="space-y-4">
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-800/50 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-100">Continuous Audible Dose Alarm</p>
                    <p className="text-xs text-slate-400">Loop alarm chime continuously until you tap Dismiss or Mark as Taken.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(prefsForm.alarm_sound)}
                    onChange={e => setPrefsForm({ ...prefsForm, alarm_sound: e.target.checked })}
                    className="w-5 h-5 rounded text-blue-400 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-800/50 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-100">Low Stock Inventory Alerts</p>
                    <p className="text-xs text-slate-400">Show low stock badges in the top notification bell popover.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(prefsForm.low_stock_alerts)}
                    onChange={e => setPrefsForm({ ...prefsForm, low_stock_alerts: e.target.checked })}
                    className="w-5 h-5 rounded text-blue-400 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-800/50 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-100">In-App Reminder Banners</p>
                    <p className="text-xs text-slate-400">Display toast confirmation and alarm notification banners.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(prefsForm.browser_notifications)}
                    onChange={e => setPrefsForm({ ...prefsForm, browser_notifications: e.target.checked })}
                    className="w-5 h-5 rounded text-blue-400 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-100">Reminder Lead Time</p>
                    <p className="text-xs text-slate-400">Choose how early you want reminders highlighted.</p>
                  </div>
                  <select
                    value={prefsForm.reminder_lead_minutes ?? 0}
                    onChange={e => setPrefsForm({ ...prefsForm, reminder_lead_minutes: parseInt(e.target.value, 10) || 0 })}
                    className="input-field sm:w-52 text-xs font-semibold"
                  >
                    <option value={0}>At exact scheduled time</option>
                    <option value={5}>5 minutes before</option>
                    <option value={10}>10 minutes before</option>
                    <option value={15}>15 minutes before</option>
                  </select>
                </div>

                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={savingPrefs} className="btn-primary">
                    {savingPrefs ? 'Saving...' : 'Save Preferences'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {showLogoutModal && (
        <Modal
          title="Confirm Log Out"
          onClose={() => setShowLogoutModal(false)}
          footer={
            <>
              <button type="button" onClick={() => setShowLogoutModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmLogout} className="btn-danger">
                Confirm Log Out
              </button>
            </>
          }
        >
          <div className="py-2 text-slate-300 text-sm">
            <p className="font-semibold text-base text-slate-100 mb-1">Are you sure you want to log out?</p>
            <p className="text-xs text-slate-400">
              You will need to sign in again to access your medication records and schedules.
            </p>
          </div>
        </Modal>
      )}
    </div>
  )
}
