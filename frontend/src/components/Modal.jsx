import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icons'

export default function Modal({ title, onClose, children, footer, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!onClose) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const modalContent = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm pointer-events-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative z-[101] w-full ${maxWidth} bg-[#111A2C] rounded-2xl shadow-xl border border-slate-800 overflow-hidden transform transition-all pointer-events-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/70">
          <h2 className="text-base font-bold text-slate-100">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Icon name="x" className="w-4 h-4" strokeWidth={2.2} />
          </button>
        </div>
        <div className="px-6 py-5 max-h-[80vh] overflow-y-auto">{children}</div>
        {footer && <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-800/70 flex items-center justify-end gap-2.5">{footer}</div>}
      </div>
    </div>
  )

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body)
  }

  return modalContent
}
