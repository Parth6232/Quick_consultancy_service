import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from '../utils/iconMap.jsx'

const STYLES = {
  error:
    'bg-white dark:bg-slate-800 border-red-200 dark:border-red-500/40 text-red-700 dark:text-red-300',
  success:
    'bg-white dark:bg-slate-800 border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300',
  info:
    'bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-500/40 text-slate-800 dark:text-slate-100',
}

const ICONS = {
  error: 'FaBan',
  success: 'FaCheck',
  info: 'FaCircleInfo',
}

const ToastHost = () => {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const handler = (e) => {
      const toast = e.detail
      if (!toast?.message) return
      setToasts((prev) => [...prev.slice(-3), toast])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id))
      }, 4500)
    }
    window.addEventListener('qcs:toast', handler)
    return () => window.removeEventListener('qcs:toast', handler)
  }, [])

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-md text-sm font-medium ${STYLES[t.type] || STYLES.info}`}
          >
            <Icon name={ICONS[t.type] || ICONS.info} className="mt-0.5 shrink-0" />
            <span className="flex-1 leading-snug">{t.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              aria-label="Dismiss notification"
              className="opacity-60 hover:opacity-100 transition cursor-pointer"
            >
              <Icon name="FaXmark" className="text-xs" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default ToastHost
