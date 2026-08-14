import { useRef, useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Camera, Upload, Download, Image, Sparkles, SlidersHorizontal } from 'lucide-react'
import { useScore } from '../../context/ScoreContext'

const OVERLAYS = [
  {
    id: 'freedom',
    label: 'Freedom Vibe 2026',
    accent: '#FF9933',
    tagline: 'Celebrating 79 Years of Freedom',
    badge: '🇮🇳 AZAADI FEST 2026',
  },
  {
    id: 'fresher',
    label: 'Proud Indian Fresher',
    accent: '#138808',
    tagline: 'First Year · Infinite Dreams',
    badge: '🎓 PROUD INDIAN FRESHER',
  },
  {
    id: 'scie',
    label: 'Engineered by SCIE',
    accent: '#000080',
    tagline: 'SCIE — IEI · GNDEC Ludhiana',
    badge: '⚙️ ENGINEERED BY SCIE',
  },
]

const PHOTO_FILTERS = [
  { id: 'normal', name: 'Natural', filter: 'none', previewCss: 'none' },
  { id: 'saffron', name: '🌅 Saffron Glow', filter: 'saturate(1.5) contrast(1.15) sepia(0.25) hue-rotate(-15deg)', previewCss: 'saturate(1.5) contrast(1.15) sepia(0.25) hue-rotate(-15deg)' },
  { id: 'emerald', name: '🌿 Emerald Crisp', filter: 'saturate(1.4) contrast(1.2) hue-rotate(25deg)', previewCss: 'saturate(1.4) contrast(1.2) hue-rotate(25deg)' },
  { id: 'vintage', name: '📜 1947 Vintage', filter: 'sepia(0.65) contrast(1.1) brightness(0.95)', previewCss: 'sepia(0.65) contrast(1.1) brightness(0.95)' },
  { id: 'tricolor', name: '🇮🇳 Tricolor Aura', filter: 'contrast(1.3) saturate(1.6) brightness(1.05)', previewCss: 'contrast(1.3) saturate(1.6) brightness(1.05)' },
  { id: 'mono', name: '🎞️ Cinematic B&W', filter: 'grayscale(100%) contrast(1.35) brightness(1.05)', previewCss: 'grayscale(100%) contrast(1.35) brightness(1.05)' },
]

const STORY_W = 1080
const STORY_H = 1920

export default function Photobooth() {
  const canvasRef = useRef(null)
  const fileRef = useRef(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [image, setImage] = useState(null)
  const [overlay, setOverlay] = useState(OVERLAYS[0])
  const [selectedFilter, setSelectedFilter] = useState(PHOTO_FILTERS[0])
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraLoading, setCameraLoading] = useState(false)
  const { addScore } = useScore()

  const drawCard = useCallback((img, activeOverlay = overlay, activeFilter = selectedFilter) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = STORY_W
    canvas.height = STORY_H

    // Ambient dark tricolor gradient background
    const grad = ctx.createLinearGradient(0, 0, 0, STORY_H)
    grad.addColorStop(0, '#000080')
    grad.addColorStop(0.35, '#1a1a6e')
    grad.addColorStop(1, '#0a0a40')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, STORY_W, STORY_H)

    if (img) {
      const aspect = img.width / img.height
      let dw, dh, dx, dy
      const targetW = STORY_W - 120
      const targetH = STORY_H * 0.65
      if (aspect > targetW / targetH) {
        dh = targetH
        dw = dh * aspect
        dx = (STORY_W - dw) / 2
        dy = 180
      } else {
        dw = targetW
        dh = dw / aspect
        dx = 60
        dy = 180 + (targetH - dh) / 2
      }

      ctx.save()
      ctx.beginPath()
      ctx.roundRect(60, 180, targetW, targetH, 40)
      ctx.clip()

      // Apply selected filter to canvas image
      if (activeFilter.filter && activeFilter.filter !== 'none') {
        ctx.filter = activeFilter.filter
      }
      ctx.drawImage(img, dx, dy, dw, dh)
      ctx.restore()
      ctx.filter = 'none'
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.06)'
      ctx.beginPath()
      ctx.roundRect(60, 180, STORY_W - 120, STORY_H * 0.65, 40)
      ctx.fill()
    }

    // Top Flag stripe
    ctx.fillStyle = '#FF9933'
    ctx.fillRect(0, 0, STORY_W, 14)
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 14, STORY_W, 14)
    ctx.fillStyle = '#138808'
    ctx.fillRect(0, 28, STORY_W, 14)

    // Glass Card Footer
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.beginPath()
    ctx.roundRect(40, STORY_H * 0.74, STORY_W - 80, 390, 30)
    ctx.fill()

    ctx.fillStyle = activeOverlay.accent
    ctx.font = 'bold 36px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(activeOverlay.badge, STORY_W / 2, STORY_H * 0.74 + 75)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 54px sans-serif'
    ctx.fillText(activeOverlay.label, STORY_W / 2, STORY_H * 0.74 + 150)

    ctx.font = '30px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ctx.fillText(activeOverlay.tagline, STORY_W / 2, STORY_H * 0.74 + 215)

    ctx.font = '24px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fillText('SCIE — IEI · GNDEC Ludhiana', STORY_W / 2, STORY_H * 0.74 + 280)

    ctx.fillStyle = 'rgba(255,255,255,0.35)'
    ctx.font = '20px sans-serif'
    ctx.fillText('#AzaadiFest2026 #SCIE #GNDECLudhiana #JaiHind', STORY_W / 2, STORY_H - 60)
  }, [overlay, selectedFilter])

  // Attach video stream whenever camera is turned on and video element mounts
  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
      videoRef.current.play().catch(() => {})
    }
  }, [cameraOn])

  const loadImage = (src) => {
    const img = new window.Image()
    img.onload = () => {
      setImage(img)
      drawCard(img, overlay, selectedFilter)
      addScore('photobooth', 10)
    }
    img.src = src
  }

  const handleUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => loadImage(ev.target.result)
    reader.readAsDataURL(file)
  }

  const startCamera = async () => {
    setCameraLoading(true)
    try {
      let stream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        })
      } catch {
        // Fallback for general webcams without facingMode
        stream = await navigator.mediaDevices.getUserMedia({ video: true })
      }

      streamRef.current = stream
      setCameraOn(true)
    } catch (err) {
      console.error('Camera error:', err)
      alert('Camera access could not be opened. Please check browser permissions or upload a photo.')
    } finally {
      setCameraLoading(false)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCameraOn(false)
  }

  const snapPhoto = () => {
    const video = videoRef.current
    if (!video) return
    const tmp = document.createElement('canvas')
    tmp.width = video.videoWidth || 640
    tmp.height = video.videoHeight || 480
    const ctx = tmp.getContext('2d')
    // Mirror the capture horizontally since it's front camera
    ctx.translate(tmp.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0, tmp.width, tmp.height)
    loadImage(tmp.toDataURL('image/png'))
    stopCamera()
  }

  const selectOverlay = (o) => {
    setOverlay(o)
    drawCard(image, o, selectedFilter)
  }

  const selectFilter = (f) => {
    setSelectedFilter(f)
    drawCard(image, overlay, f)
  }

  const download = () => {
    drawCard(image, overlay, selectedFilter)
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `tricolor-${overlay.id}-${selectedFilter.id}-scie.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    addScore('photobooth', 20)
  }

  return (
    <div className="space-y-6">
      {/* Upload / Camera Controls */}
      <div className="flex flex-wrap gap-3 justify-center">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-2 px-5 py-3 rounded-xl glass-dark text-navy font-semibold hover:glow-saffron transition-all"
        >
          <Upload className="w-5 h-5" /> Upload Photo
        </motion.button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />

        {!cameraOn ? (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={startCamera}
            disabled={cameraLoading}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-navy text-white font-semibold shadow-lg hover:shadow-navy/40 transition-all disabled:opacity-50"
          >
            <Camera className="w-5 h-5" /> {cameraLoading ? 'Opening Camera...' : 'Snap from Camera'}
          </motion.button>
        ) : (
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={snapPhoto}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald text-white font-semibold animate-pulse shadow-lg shadow-emerald/30"
            >
              <Camera className="w-5 h-5" /> Click Photo!
            </motion.button>
            <button
              onClick={stopCamera}
              className="px-4 py-3 rounded-xl glass-dark text-navy/70 hover:text-navy text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Live Camera View when active */}
      {cameraOn && (
        <div className="flex flex-col items-center gap-2">
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-emerald max-w-xs w-full bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-auto mirror"
              style={{ transform: 'scaleX(-1)', filter: selectedFilter.previewCss }}
            />
            <div className="absolute top-2 right-2 px-2 py-1 bg-red-500/80 text-white text-xs font-semibold rounded-full flex items-center gap-1 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-white" /> LIVE
            </div>
          </div>
          <p className="text-xs text-navy/50">Align your face and click "Click Photo!" above</p>
        </div>
      )}

      {/* Photo Filters Section */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-navy/50 text-center mb-2 flex items-center justify-center gap-1">
          <SlidersHorizontal className="w-3.5 h-3.5" /> 1. Choose Photo Filter
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {PHOTO_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => selectFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                selectedFilter.id === f.id
                  ? 'bg-navy text-white shadow-md'
                  : 'glass-dark text-navy/80 hover:text-navy hover:glow-saffron'
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>
      </div>

      {/* Badge Overlays Section */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-navy/50 text-center mb-2 flex items-center justify-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> 2. Choose Badge Theme
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {OVERLAYS.map((o) => (
            <button
              key={o.id}
              onClick={() => selectOverlay(o)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                overlay.id === o.id ? 'text-white shadow-lg' : 'glass-dark text-navy hover:glow-emerald'
              }`}
              style={overlay.id === o.id ? { backgroundColor: o.accent } : {}}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preview & Download */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-navy/10" style={{ width: 270, height: 480 }}>
          <canvas ref={canvasRef} className="w-full h-full object-cover" style={{ width: 270, height: 480 }} />
          {!image && !cameraOn && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy/10 backdrop-blur-sm">
              <Image className="w-12 h-12 text-navy/30 mb-2" />
              <p className="text-sm text-navy/40">Upload or snap a photo</p>
            </div>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={download}
          className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-saffron to-saffron/80 text-white font-semibold shadow-lg shadow-saffron/30"
        >
          <Download className="w-5 h-5" /> Download Story Card
        </motion.button>
        <p className="text-xs text-navy/40">1080×1920 HD · Perfect for Instagram Story & WhatsApp Status</p>
      </div>
    </div>
  )
}

