import { useEffect, useRef, useState, useCallback } from 'react'
import ReactDOM from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../utils/iconMap'

const ImageCropperModal = ({
  file,
  src,
  aspect = 16 / 9,
  outputWidth = 1200,
  title = 'Adjust image',
  allowSkip = true,
  onConfirm,
  onCancel,
  onSkip,
}) => {
  const frameRef = useRef(null)
  const applyButtonRef = useRef(null)
  const previousActiveElementRef = useRef(null)
  const imgRef = useRef(null)

  // Loading states
  const [objectUrl, setObjectUrl] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState('')

  // Natural image dimensions
  const [imgDims, setImgDims] = useState({ iw: 0, ih: 0 })

  // Frame measured dimensions
  const [frameW, setFrameW] = useState(0)

  // Editor states
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [bgMode, setBgMode] = useState('Blur') // 'Blur' | 'White' | 'Dark'

  // Pointer tracking for drag & pinch
  const pointersRef = useRef(new Map())
  const prevPointersDistRef = useRef(null)

  // Lock scroll & restore focus
  useEffect(() => {
    previousActiveElementRef.current = document.activeElement
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = setTimeout(() => {
      applyButtonRef.current?.focus()
    }, 60)

    return () => {
      clearTimeout(focusTimer)
      document.body.style.overflow = originalOverflow
      if (
        previousActiveElementRef.current &&
        typeof previousActiveElementRef.current.focus === 'function'
      ) {
        previousActiveElementRef.current.focus()
      }
    }
  }, [])

  // Close on Esc
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isExporting) {
        e.preventDefault()
        onCancel?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onCancel, isExporting])

  // Load image from file or src
  useEffect(() => {
    let active = true
    let createdUrl = ''

    setIsLoading(true)
    setLoadError(false)

    const loadImage = async () => {
      try {
        if (file) {
          createdUrl = URL.createObjectURL(file)
        } else if (src) {
          const res = await fetch(src, { mode: 'cors' })
          if (!res.ok) throw new Error('Fetch failed')
          const blob = await res.blob()
          createdUrl = URL.createObjectURL(blob)
        } else {
          return
        }

        if (!active) {
          if (createdUrl) URL.revokeObjectURL(createdUrl)
          return
        }

        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          if (!active) return
          imgRef.current = img
          setImgDims({ iw: img.naturalWidth, ih: img.naturalHeight })
          setObjectUrl(createdUrl)
          setIsLoading(false)
        }
        img.onerror = () => {
          if (!active) return
          setIsLoading(false)
          setLoadError(true)
        }
        img.src = createdUrl
      } catch (err) {
        console.error('Failed to load image for cropping:', err)
        if (active) {
          setIsLoading(false)
          setLoadError(true)
        }
      }
    }

    loadImage()

    return () => {
      active = false
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl)
      }
    }
  }, [file, src])

  // Observe frame width
  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width
        if (w > 0) {
          setFrameW(w)
        }
      }
    })
    ro.observe(frame)
    return () => ro.disconnect()
  }, [isLoading, loadError])

  const { iw, ih } = imgDims
  const W = frameW
  const H = W > 0 && aspect > 0 ? W / aspect : 0

  // Scales & limits
  const coverScale = W > 0 && H > 0 && iw > 0 && ih > 0 ? Math.max(W / iw, H / ih) : 1
  const containScale = W > 0 && H > 0 && iw > 0 && ih > 0 ? Math.min(W / iw, H / ih) : 1
  const minZoom = coverScale > 0 ? Math.min(1, containScale / coverScale) : 0.25
  const maxZoom = 4

  // Clamping function
  const clampOffset = useCallback(
    (x, y, curZoom, curW, curH) => {
      if (!curW || !curH || !iw || !ih) return { x, y }
      const cScale = Math.max(curW / iw, curH / ih)
      const scale = cScale * curZoom
      const curRw = iw * scale
      const curRh = ih * scale

      let clampedX = x
      if (curRw >= curW) {
        const max = (curRw - curW) / 2
        clampedX = Math.max(-max, Math.min(max, x))
      } else {
        const max = (curW - curRw) / 2
        clampedX = Math.max(-max, Math.min(max, x))
      }

      let clampedY = y
      if (curRh >= curH) {
        const max = (curRh - curH) / 2
        clampedY = Math.max(-max, Math.min(max, y))
      } else {
        const max = (curH - curRh) / 2
        clampedY = Math.max(-max, Math.min(max, y))
      }

      return { x: clampedX, y: clampedY }
    },
    [iw, ih]
  )

  // Zoom update handler that preserves center and clamps
  const updateZoom = useCallback(
    (targetZoom) => {
      const clampedZoom = Math.max(minZoom, Math.min(maxZoom, targetZoom))
      setZoom((oldZoom) => {
        const ratio = oldZoom > 0 ? clampedZoom / oldZoom : 1
        setOffset((oldOffset) =>
          clampOffset(oldOffset.x * ratio, oldOffset.y * ratio, clampedZoom, W, H)
        )
        return clampedZoom
      })
    },
    [minZoom, maxZoom, clampOffset, W, H]
  )

  // Re-clamp on frame resize or dimension change
  useEffect(() => {
    if (W > 0 && H > 0 && iw > 0 && ih > 0) {
      setOffset((cur) => clampOffset(cur.x, cur.y, zoom, W, H))
    }
  }, [W, H, iw, ih, clampOffset, zoom])

  // Wheel listener attached directly with passive: false so preventDefault works
  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    const handleWheel = (e) => {
      e.preventDefault()
      const factor = e.deltaY < 0 ? 1.08 : 1 / 1.08
      setZoom((curZoom) => {
        const nextZoom = Math.max(minZoom, Math.min(maxZoom, curZoom * factor))
        const ratio = curZoom > 0 ? nextZoom / curZoom : 1
        setOffset((oldOffset) =>
          clampOffset(oldOffset.x * ratio, oldOffset.y * ratio, nextZoom, W, H)
        )
        return nextZoom
      })
    }

    frame.addEventListener('wheel', handleWheel, { passive: false })
    return () => frame.removeEventListener('wheel', handleWheel)
  }, [minZoom, maxZoom, W, H, clampOffset])

  // Pointer events for drag and pinch
  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointersRef.current.size === 2) {
      const [p1, p2] = Array.from(pointersRef.current.values())
      prevPointersDistRef.current = Math.hypot(p1.x - p2.x, p1.y - p2.y)
    }
  }

  const handlePointerMove = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return

    if (pointersRef.current.size === 1) {
      const prev = pointersRef.current.get(e.pointerId)
      const dx = e.clientX - prev.x
      const dy = e.clientY - prev.y
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })

      setOffset((cur) => clampOffset(cur.x + dx, cur.y + dy, zoom, W, H))
    } else if (pointersRef.current.size === 2) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      const [p1, p2] = Array.from(pointersRef.current.values())
      const currentDist = Math.hypot(p1.x - p2.x, p1.y - p2.y)

      if (prevPointersDistRef.current && prevPointersDistRef.current > 0) {
        const factor = currentDist / prevPointersDistRef.current
        setZoom((curZoom) => {
          const nextZoom = Math.max(minZoom, Math.min(maxZoom, curZoom * factor))
          const ratio = curZoom > 0 ? nextZoom / curZoom : 1
          setOffset((oldOffset) =>
            clampOffset(oldOffset.x * ratio, oldOffset.y * ratio, nextZoom, W, H)
          )
          return nextZoom
        })
      }
      prevPointersDistRef.current = currentDist
    }
  }

  const handlePointerUpOrCancel = (e) => {
    pointersRef.current.delete(e.pointerId)
    if (pointersRef.current.size < 2) {
      prevPointersDistRef.current = null
    }
  }

  // Keyboard navigation on frame
  const handleKeyDown = (e) => {
    let dx = 0
    let dy = 0
    if (e.key === 'ArrowLeft') dx = 10
    else if (e.key === 'ArrowRight') dx = -10
    else if (e.key === 'ArrowUp') dy = 10
    else if (e.key === 'ArrowDown') dy = -10
    else if (e.key === '+' || e.key === '=') {
      e.preventDefault()
      updateZoom(zoom * 1.08)
      return
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault()
      updateZoom(zoom / 1.08)
      return
    } else {
      return
    }

    e.preventDefault()
    setOffset((cur) => clampOffset(cur.x + dx, cur.y + dy, zoom, W, H))
  }

  // Preset button actions
  const handleFitWhole = () => {
    setZoom(minZoom)
    setOffset({ x: 0, y: 0 })
  }

  const handleFillFrame = () => {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
  }

  const handleReset = () => {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
    setBgMode('Blur')
  }

  // Export
  const handleApply = async () => {
    if (!imgRef.current || !W || !H || isExporting) return
    setIsExporting(true)
    setExportError('')

    try {
      const outW = Math.min(outputWidth, 2000)
      const outH = Math.round(outW / aspect)
      const k = outW / W

      const canvas = document.createElement('canvas')
      canvas.width = outW
      canvas.height = outH
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Could not get canvas context')

      // 1) Fill the background
      if (bgMode === 'White') {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, outW, outH)
      } else if (bgMode === 'Dark') {
        ctx.fillStyle = '#0f172a'
        ctx.fillRect(0, 0, outW, outH)
      } else {
        // Blur mode: draw into a tiny canvas (32px wide), then stretch to full output
        const tinyCanvas = document.createElement('canvas')
        tinyCanvas.width = 32
        tinyCanvas.height = Math.max(1, Math.round(32 / aspect))
        const tinyCtx = tinyCanvas.getContext('2d')
        if (tinyCtx) {
          const tW = tinyCanvas.width
          const tH = tinyCanvas.height
          const tScale = Math.max(tW / iw, tH / ih)
          const trw = iw * tScale
          const trh = ih * tScale
          const tx = (tW - trw) / 2
          const ty = (tH - trh) / 2
          tinyCtx.drawImage(imgRef.current, tx, ty, trw, trh)

          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'
          ctx.drawImage(tinyCanvas, 0, 0, outW, outH)

          ctx.fillStyle = 'rgba(0,0,0,0.15)'
          ctx.fillRect(0, 0, outW, outH)
        }
      }

      // 2) Draw the image
      const scale = coverScale * zoom
      const rw = iw * scale
      const rh = ih * scale
      const drawX = (W / 2 - rw / 2 + offset.x) * k
      const drawY = (H / 2 - rh / 2 + offset.y) * k
      const drawW = rw * k
      const drawH = rh * k

      ctx.drawImage(imgRef.current, drawX, drawY, drawW, drawH)

      // 3) Convert to Blob
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setExportError('Failed to generate image.')
            setIsExporting(false)
            return
          }
          const baseName = file?.name
            ? file.name.replace(/\.[^/.]+$/, '')
            : (typeof src === 'string'
                ? src.split('/').pop()?.split('?')[0]?.replace(/\.[^/.]+$/, '')
                : '') || 'image'
          const croppedFileName = `${baseName}-cropped.jpg`
          const croppedFile = new File([blob], croppedFileName, { type: 'image/jpeg' })
          onConfirm(croppedFile)
        },
        'image/jpeg',
        0.92
      )
    } catch (err) {
      console.error('Image export failed:', err)
      setExportError('Failed to process image. Please try again.')
      setIsExporting(false)
    }
  }

  if (typeof document === 'undefined') return null

  // Rendered image dimensions for CSS inside frame
  const scale = coverScale * zoom
  const rw = iw * scale
  const rh = ih * scale
  const imgLeft = W > 0 ? W / 2 - rw / 2 + offset.x : 0
  const imgTop = H > 0 ? H / 2 - rh / 2 + offset.y : 0

  return ReactDOM.createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-cropper-title"
      className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-800 shadow-2xl p-5 border border-gray-100 dark:border-slate-700 flex flex-col"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h2
              id="image-cropper-title"
              className="text-lg font-bold text-slate-900 dark:text-white leading-tight"
            >
              {title}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              This frame is exactly how the image will appear on the card. Drag to move, zoom to fit.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isExporting}
            aria-label="Close"
            className="shrink-0 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-500 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <Icon name="FaXmark" className="text-sm" />
          </button>
        </div>

        {/* Content Body */}
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <Icon name="FaSpinner" className="text-3xl text-blue-500 animate-spin" />
            <p className="text-xs text-gray-500 dark:text-gray-400">Loading image for editing…</p>
          </div>
        ) : loadError ? (
          <div className="py-16 text-center space-y-4">
            <p className="text-sm text-red-500 font-medium">
              Could not load this image for editing. Please upload the image again.
            </p>
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-gray-200 dark:bg-slate-700 text-slate-800 dark:text-white hover:bg-gray-300 dark:hover:bg-slate-600 transition"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            {/* The Cropper Frame */}
            <div className="w-full flex items-center justify-center my-2">
              <div
                ref={frameRef}
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUpOrCancel}
                onPointerCancel={handlePointerUpOrCancel}
                style={{ aspectRatio: `${aspect}` }}
                className={`w-full max-w-[560px] relative overflow-hidden rounded-xl border-2 border-blue-500 touch-none select-none cursor-grab active:cursor-grabbing outline-none focus:ring-2 focus:ring-blue-400/50 ${
                  bgMode === 'White'
                    ? 'bg-white'
                    : bgMode === 'Dark'
                    ? 'bg-slate-900'
                    : 'bg-slate-950'
                }`}
                title="Drag to reposition, use mouse wheel or pinch to zoom"
              >
                {/* Blur Background if selected */}
                {bgMode === 'Blur' && objectUrl && (
                  <>
                    <img
                      src={objectUrl}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover blur-md scale-110 pointer-events-none opacity-80"
                    />
                    <div className="absolute inset-0 bg-black/15 pointer-events-none" />
                  </>
                )}

                {/* Main Image */}
                {objectUrl && (
                  <img
                    src={objectUrl}
                    alt="Crop preview"
                    draggable={false}
                    style={{
                      width: `${rw}px`,
                      height: `${rh}px`,
                      left: `${imgLeft}px`,
                      top: `${imgTop}px`,
                    }}
                    className="absolute max-w-none pointer-events-none select-none"
                  />
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="mt-3 space-y-3">
              {/* Zoom row */}
              <div className="flex items-center gap-3 bg-gray-50 dark:bg-slate-900/60 p-2.5 rounded-xl border border-gray-100 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => updateZoom(zoom / 1.08)}
                  aria-label="Zoom out"
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-gray-200 border border-gray-200 dark:border-slate-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition cursor-pointer text-xs"
                >
                  <Icon name="FaMagnifyingGlassMinus" />
                </button>

                <input
                  type="range"
                  min={minZoom}
                  max={maxZoom}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => updateZoom(parseFloat(e.target.value))}
                  aria-label="Zoom"
                  className="flex-1 h-1.5 bg-gray-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />

                <button
                  type="button"
                  onClick={() => updateZoom(zoom * 1.08)}
                  aria-label="Zoom in"
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-gray-200 border border-gray-200 dark:border-slate-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 transition cursor-pointer text-xs"
                >
                  <Icon name="FaMagnifyingGlassPlus" />
                </button>

                <span className="text-xs font-mono font-medium text-slate-600 dark:text-gray-300 w-12 text-right">
                  {Math.round(zoom * 100)}%
                </span>
              </div>

              {/* Quick actions & Background selector */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {/* Presets */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={handleFitWhole}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-gray-200 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 transition cursor-pointer"
                  >
                    <Icon name="FaMaximize" className="text-[10px]" />
                    <span>Fit whole image</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleFillFrame}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-gray-200 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 transition cursor-pointer"
                  >
                    <Icon name="FaCropSimple" className="text-[10px]" />
                    <span>Fill frame</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    <Icon name="FaRotateLeft" className="text-[10px]" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* Background selector */}
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-[11px] text-gray-500 dark:text-gray-400 mr-1">Background:</span>
                  <div className="inline-flex p-0.5 rounded-lg bg-gray-100 dark:bg-slate-900 border border-gray-200 dark:border-slate-700">
                    {['Blur', 'White', 'Dark'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setBgMode(mode)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                          bgMode === mode
                            ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm font-semibold'
                            : 'text-gray-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {exportError && (
                <p className="text-xs text-red-500 font-medium flex items-center gap-1 pt-1">
                  <Icon name="FaXmark" className="text-xs" /> {exportError}
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 mt-5 pt-4 border-t border-gray-100 dark:border-slate-700">
              <button
                type="button"
                onClick={onCancel}
                disabled={isExporting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>

              {allowSkip && Boolean(file) && (
                <button
                  type="button"
                  onClick={onSkip}
                  disabled={isExporting}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 transition cursor-pointer disabled:opacity-50"
                >
                  Use original
                </button>
              )}

              <button
                ref={applyButtonRef}
                type="button"
                onClick={handleApply}
                disabled={isExporting || isLoading || loadError}
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 shadow-glossy transition active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
              >
                {isExporting ? (
                  <>
                    <Icon name="FaSpinner" className="animate-spin text-xs" />
                    <span>Processing…</span>
                  </>
                ) : (
                  <span>Apply</span>
                )}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>,
    document.body
  )
}

export default ImageCropperModal
