import { createContext, useContext, useState, useCallback, useMemo, useRef } from 'react'
import Icon from '../components/Icons'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timeoutsRef = useRef(new Map())

  const removeToast = useCallback((id) => {
    const timer = timeoutsRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timeoutsRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9)
    let added = false

    setToasts((prev) => {
      // Prevent duplicate identical active notifications from stacking endlessly
      if (prev.some((t) => t.message === message && t.type === type)) {
        return prev
      }
      added = true
      return [...prev, { id, message, type }]
    })

    if (duration > 0) {
      const timer = setTimeout(() => {
        removeToast(id)
      }, duration)
      timeoutsRef.current.set(id, timer)
    }

    return added ? id : null
  }, [removeToast])

  // Memoize toast methods & context value so consumers with [toast] deps never re-run on toast changes
  const toast = useMemo(
    () => ({
      success: (msg, dur) => addToast(msg, 'success', dur),
      error: (msg, dur) => addToast(msg, 'error', dur),
      warning: (msg, dur) => addToast(msg, 'warning', dur),
      info: (msg, dur) => addToast(msg, 'info', dur),
    }),
    [addToast]
  )

  const contextValue = useMemo(
    () => ({ addToast, removeToast, toast }),
    [addToast, removeToast, toast]
  )

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {/* Top-Center Toast Container (sits above z-[100] Modals) */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[120] flex flex-col items-center gap-2.5 pointer-events-none w-full max-w-md px-4">
        {toasts.map((t) => {
          let bgStyle = 'bg-slate-800 text-slate-100 border-slate-700'
          let iconName = 'info'
          if (t.type === 'success') {
            bgStyle = 'bg-emerald-600/90 text-white border-emerald-500/50 shadow-emerald-950/30'
            iconName = 'checkCircle'
          } else if (t.type === 'error') {
            bgStyle = 'bg-rose-600/90 text-white border-rose-500/50 shadow-rose-950/30'
            iconName = 'xCircle'
          } else if (t.type === 'warning') {
            bgStyle = 'bg-amber-500/90 text-slate-950 border-amber-400/50 shadow-amber-950/30'
            iconName = 'alert'
          }

          return (
            <div
              key={t.id}
              className={`pointer-events-none flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold tracking-wide w-full transition-all duration-300 animate-slide-down ${bgStyle}`}
              role="alert"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <Icon name={iconName} className="w-3.5 h-3.5" strokeWidth={2.4} />
                </span>
                <span className="truncate break-words">{t.message}</span>
              </div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="pointer-events-auto text-white/70 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors flex-shrink-0"
                aria-label="Close toast"
              >
                <Icon name="x" className="w-3.5 h-3.5" strokeWidth={2.4} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

let activeAlarmInterval = null
let activeAlarmCtx = null

function playAlarmChime(ctx) {
  if (!ctx || ctx.state === 'closed') return
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }

  const playTone = (freq, start, duration) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, ctx.currentTime + start)
    gain.gain.setValueAtTime(0.3, ctx.currentTime + start)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime + start)
    osc.stop(ctx.currentTime + start + duration)
  }

  // Melodic repeating chime pattern (A5, C#6, E6)
  playTone(880, 0, 0.3)
  playTone(1108.73, 0.15, 0.3)
  playTone(1318.51, 0.3, 0.5)
  playTone(880, 0.7, 0.3)
  playTone(1108.73, 0.85, 0.3)
  playTone(1318.51, 1.0, 0.6)
}

export function stopAlarmSound() {
  if (activeAlarmInterval) {
    clearInterval(activeAlarmInterval)
    activeAlarmInterval = null
  }
  if (activeAlarmCtx) {
    const ctxToClose = activeAlarmCtx
    activeAlarmCtx = null
    if (ctxToClose.state !== 'closed') {
      ctxToClose.close().catch(() => {})
    }
  }
}

export function startAlarmSound() {
  try {
    stopAlarmSound()
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return

    activeAlarmCtx = new AudioContext()
    playAlarmChime(activeAlarmCtx)
    activeAlarmInterval = setInterval(() => {
      playAlarmChime(activeAlarmCtx)
    }, 2200)
  } catch (err) {
    console.warn('AudioContext playback error:', err)
  }
}

/**
 * High-fidelity Audible Alarm sound using Web Audio API synth chime.
 * Generates an audible 2-stage melodic chime without requiring external audio assets.
 */
export function playAlarmSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    const ctx = new AudioContext()
    playAlarmChime(ctx)

    setTimeout(() => {
      if (ctx.state !== 'closed') {
        ctx.close().catch(() => {})
      }
    }, 2000)
  } catch (err) {
    console.warn('AudioContext playback error:', err)
  }
}
