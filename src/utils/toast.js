export const showToast = (message, type = 'info') => {
  if (typeof window === 'undefined' || !message) return
  window.dispatchEvent(
    new CustomEvent('qcs:toast', {
      detail: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        message,
        type,
      },
    }),
  )
}
