import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { compressAvatarFile } from '../utils/imageUtils'
import Icon from '../components/Icons'

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('patient')
  const [rememberMe, setRememberMe] = useState(true)
  const [avatarUrl, setAvatarUrl] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef(null)

  const { login, register } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const validateEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await compressAvatarFile(file)
      setAvatarUrl(dataUrl)
      toast.success('Profile photo attached!')
    } catch (err) {
      toast.error(err.message || 'Could not process selected photo.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 8 || password.length > 15) {
      setError('Password must be between 8 and 15 characters long.')
      return
    }

    if (isRegister) {
      if (!name.trim()) {
        setError('Full name is required.')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
    }

    setLoading(true)

    try {
      if (isRegister) {
        await register({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          role,
          avatar_url: avatarUrl
        })
        setIsRegister(false)
        setPassword('')
        setConfirmPassword('')
        setAvatarUrl(null)
        setSuccessMessage('Registration successful! Please sign in.')
        toast.success('Registration successful! Please sign in.')
      } else {
        await login(email.trim().toLowerCase(), password, rememberMe)
        toast.success('Signed in successfully!')
        navigate('/')
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Authentication failed. Please verify credentials.'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = (e) => {
    const val = e.target.value
    setPassword(val)
    if (val.length > 0 && (val.length < 8 || val.length > 15)) {
      setError('Password must be between 8 and 15 characters.')
    } else {
      setError('')
    }
  }

  const handleEmailChange = (e) => {
    const val = e.target.value
    setEmail(val)
    if (val.length > 0 && !validateEmail(val)) {
      setError('Invalid email address format.')
    } else {
      setError('')
    }
  }

  return (
    <div className="min-h-screen bg-[#0b1120] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-[#111A2C] rounded-3xl shadow-2xl shadow-blue-900/10 border border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Blue Medical Showcase Panel */}
        <div className="lg:col-span-6 relative bg-gradient-to-br from-[#0A2558] via-[#1346A2] to-[#2563EB] text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden min-h-[300px]">
          {/* Decorative soft gradient waves */}
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-sky-400/20 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-blue-300/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 text-center lg:text-left mt-2">
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center mx-auto lg:mx-0 mb-4 shadow-lg">
              <svg className="w-8 h-8 text-sky-200" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">MediRemind</h1>
            <p className="text-sky-100/90 text-sm font-medium mt-1">Take Your Medicine. On Time.</p>
            <p className="text-blue-100/80 text-sm mt-5 leading-relaxed max-w-sm mx-auto lg:mx-0">
              {isRegister
                ? 'Join us today and start managing your medication schedules, dosages, and adherence effortlessly.'
                : 'Your health, our priority. Track daily prescriptions and never miss a scheduled dose again.'}
            </p>
          </div>

          {/* Vector Illustration: Medicine Bottle, Clock & Capsules */}
          <div className="relative z-10 mt-8 flex items-center justify-center lg:justify-start">
            <svg className="w-64 h-40 drop-shadow-xl" viewBox="0 0 280 170" fill="none">
              {/* Capsule left */}
              <g transform="rotate(-25 46 115)">
                <rect x="20" y="98" width="52" height="24" rx="12" fill="#E0F2FE" />
                <path d="M46 98H60C66.6274 98 72 103.373 72 110C72 116.627 66.6274 122 60 122H46V98Z" fill="#38BDF8" />
              </g>
              {/* Medicine Bottle */}
              <rect x="78" y="34" width="84" height="110" rx="16" fill="#F8FAFC" />
              <rect x="86" y="18" width="68" height="20" rx="6" fill="#38BDF8" />
              <rect x="92" y="60" width="56" height="58" rx="10" fill="#DBEAFE" />
              <path d="M120 74V104M105 89H135" stroke="#1D4ED8" strokeWidth="8" strokeLinecap="round" />
              {/* Alarm Clock */}
              <circle cx="196" cy="108" r="38" fill="#1E40AF" stroke="#93C5FD" strokeWidth="6" />
              <circle cx="196" cy="108" r="29" fill="#FFFFFF" />
              <path d="M196 90V108L208 116" stroke="#1D4ED8" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="196" cy="108" r="3.5" fill="#1D4ED8" />
            </svg>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center bg-[#111A2C]">
          <div className="max-w-md w-full mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
                {isRegister ? 'Create Your Account' : 'Welcome Back!'}
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-1">
                {isRegister ? 'Sign up to get started with MediRemind' : 'Sign in to continue to your account'}
              </p>
            </div>

            {successMessage && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs font-semibold flex items-center gap-2">
                <Icon name="checkCircle" className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2">
                <Icon name="xCircle" className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Optional Profile Photo Upload on Register */}
              {isRegister && (
                <div className="flex flex-col items-center mb-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="group relative w-20 h-20 rounded-full bg-blue-500/10 border-2 border-dashed border-blue-500/40 hover:border-blue-500 flex items-center justify-center overflow-hidden transition-all"
                    title="Upload profile photo"
                  >
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <svg className="w-8 h-8 text-blue-400 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-bold text-slate-300 hover:text-blue-400 mt-1.5"
                  >
                    {avatarUrl ? 'Change Profile Photo' : 'Upload Profile Photo'}
                  </button>
                </div>
              )}

              {isRegister && (
                <div>
                  <label className="text-xs font-bold text-slate-300 mb-1 block">Full Name *</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Full Name"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-300 mb-1 block">Email Address *</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={handleEmailChange}
                    placeholder="Email Address"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-300 block">Password *</label>
                  <span className="text-[10px] text-slate-500 font-medium">8-15 characters</span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={15}
                    value={password}
                    onChange={handlePasswordChange}
                    placeholder="Password"
                    className="input-field pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {showPassword ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      ) : (
                        <>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </>
                      )}
                    </svg>
                  </button>
                </div>
              </div>

              {isRegister && (
                <>
                  <div>
                    <label className="text-xs font-bold text-slate-300 mb-1 block">Confirm Password *</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </span>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        maxLength={15}
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="Confirm Password"
                        className="input-field pl-10 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-1"
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 mb-1 block">Account Role</label>
                    <select
                      value={role}
                      onChange={e => setRole(e.target.value)}
                      className="input-field"
                    >
                      <option value="patient">Patient (Self Management)</option>
                      <option value="caregiver">Caregiver (Manage Family / Dependents)</option>
                    </select>
                  </div>
                </>
              )}

              {!isRegister && (
                <div className="flex items-center justify-between pt-0.5">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-600 text-blue-400 focus:ring-blue-500"
                    />
                    <span className="text-xs font-semibold text-slate-500">Remember Me</span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 rounded-xl font-bold mt-2 text-sm shadow-md shadow-blue-600/20"
              >
                {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 text-center text-xs text-slate-400">
              {isRegister ? 'Already have an account? ' : "Don't have an account? "}
              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister)
                  setError('')
                  setSuccessMessage('')
                }}
                className="font-bold text-blue-400 hover:text-blue-300"
              >
                {isRegister ? 'Sign In' : 'Register here'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
