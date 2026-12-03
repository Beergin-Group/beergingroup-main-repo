import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

export function getStoredToken() {
  return localStorage.getItem('mediremind_token') || sessionStorage.getItem('mediremind_token')
}

export function clearAuthStorage() {
  localStorage.removeItem('mediremind_token')
  localStorage.removeItem('mediremind_user')
  sessionStorage.removeItem('mediremind_token')
  sessionStorage.removeItem('mediremind_user')
}

api.interceptors.request.use(
  config => {
    const token = getStoredToken()
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      const requestUrl = err.config?.url || ''
      const isPasswordCheck = requestUrl.includes('/auth/password') || requestUrl.includes('/auth/login')
      if (!isPasswordCheck) {
        clearAuthStorage()
        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(err)
  }
)

export default api
