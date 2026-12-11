import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api, { getStoredToken, clearAuthStorage } from '../services/api'

const AuthContext = createContext(null)

export const DEFAULT_NOTIFICATION_PREFS = {
  alarm_sound: true,
  browser_notifications: true,
  low_stock_alerts: true,
  reminder_lead_minutes: 0
}

function getStoredUser() {
  const raw = localStorage.getItem('mediremind_user') || sessionStorage.getItem('mediremind_user')
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch (_) {
    return null
  }
}

function persistAuthState(token, user, preferLocal = null) {
  const useLocal = preferLocal !== null ? preferLocal : Boolean(localStorage.getItem('mediremind_token'))
  clearAuthStorage()
  const storage = useLocal ? localStorage : sessionStorage
  if (token) storage.setItem('mediremind_token', token)
  if (user) storage.setItem('mediremind_user', JSON.stringify(user))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser())
  const [token, setToken] = useState(() => getStoredToken())
  const [loading, setLoading] = useState(true)
  const [activeDependentId, setActiveDependentId] = useState(null)
  const [dependents, setDependents] = useState([])

  const loadDependents = useCallback(async () => {
    try {
      const res = await api.get('/caregiver/dependents')
      if (res.data?.success) {
        setDependents(res.data.data)
      }
    } catch (e) {
      // not caregiver or error
    }
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me')
      if (res.data?.success && res.data.user) {
        setUser(res.data.user)
        persistAuthState(getStoredToken(), res.data.user)
      }
    } catch (_) {
      // keep stored state if offline
    }
  }, [])

  useEffect(() => {
    const storedUser = getStoredUser()
    if (storedUser && token) {
      setUser(storedUser)
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      loadDependents()
      refreshUser()
    }
    setLoading(false)
  }, [token, loadDependents, refreshUser])

  const login = async (email, password, rememberMe = true) => {
    const res = await api.post('/auth/login', { email, password })
    const { token: t, user: u } = res.data
    setToken(t)
    setUser(u)
    persistAuthState(t, u, rememberMe)
    api.defaults.headers.common['Authorization'] = `Bearer ${t}`
    await loadDependents()
    return u
  }

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData)
    return res.data
  }

  const updateProfile = async (payload) => {
    const res = await api.put('/auth/profile', payload)
    if (res.data?.success && res.data.user) {
      const nextToken = res.data.token || token
      setUser(res.data.user)
      if (res.data.token) {
        setToken(res.data.token)
        api.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`
      }
      persistAuthState(nextToken, res.data.user)
    }
    return res.data
  }

  const changePassword = async (currentPassword, newPassword) => {
    const res = await api.put('/auth/password', {
      current_password: currentPassword,
      new_password: newPassword
    })
    return res.data
  }

  const updateNotificationPrefs = async (prefs) => {
    const res = await api.put('/auth/notifications', prefs)
    if (res.data?.success && res.data.user) {
      setUser(res.data.user)
      persistAuthState(getStoredToken(), res.data.user)
    }
    return res.data
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    setActiveDependentId(null)
    setDependents([])
    clearAuthStorage()
    delete api.defaults.headers.common['Authorization']
  }

  const notificationPrefs = {
    ...DEFAULT_NOTIFICATION_PREFS,
    ...(user?.notification_prefs || {})
  }

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      register,
      logout,
      loading,
      activeDependentId,
      setActiveDependentId,
      dependents,
      refreshDependents: loadDependents,
      refreshUser,
      updateProfile,
      changePassword,
      updateNotificationPrefs,
      notificationPrefs
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
