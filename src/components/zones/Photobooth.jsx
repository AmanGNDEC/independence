import { useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Camera, Upload, Download, Image } from 'lucide-react'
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
    tagline: 'SCIE — IEI · Students Chapter',
    badge: '⚙️ ENGINEERED BY SCIE',
  },
]

const STORY_W = 1080
const STORY_H = 1920

export default function Photobooth() {
  const canvasRef = useRef(null)
  const fileRef = useRef(null)
  const videoRef = useRef(null)
  const [image, setImage] = useState(null)
  const [overlay, setOverlay] = useState(OVERLAYS[0])
  const [cameraOn, setCameraOn] = useState(false)
  const { addScore } = useScore()

  const drawCard = useCallback((img) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = STORY_W
    canvas.height = STORY_H

    const grad = ctx.createLinearGradient(0, 0, 0, STORY_H)
    grad.addColorStop(0, '#000080')
    grad.addColorStop(0.3, '#1a1a6e')
    grad.addColorStop(1, '#0a0a40')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, STORY_W, STORY_H)

    if (img) {
      const aspect = img.width / img.height
      let dw, dh, dx, dy
      if (aspect > STORY_W / (STORY_H * 0.65)) {
        dh = STORY_H * 0.65
        dw = dh * aspect
        dx = (STORY_W - dw) / 2
        dy = 180
      } else {
        dw = STORY_W
        dh = dw / aspect
        dx = 0
        dy = 180 + (STORY_H * 0.65 - dh) / 2
      }
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(60, 160, STORY_W - 120, STORY_H * 0.65, 40)
      ctx.clip()
      ctx.drawImage(img, dx, dy, dw, dh)
      ctx.restore()
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.05)'
      ctx.beginPath()
      ctx.roundRect(60, 160, STORY_W - 120, STORY_H * 0.65, 40)
      ctx.fill()
    }

    ctx.fillStyle = overlay.accent
    ctx.fillRect(0, 0, STORY_W, 12)
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 12, STORY_W, 12)
    ctx.fillStyle = '#138808'
    ctx.fillRect(0, 24, STORY_W, 12)

    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.beginPath()
    ctx.roundRect(40, STORY_H * 0.72, STORY_W - 80, 420, 30)
    ctx.fill()

    ctx.fillStyle = overlay.accent
    ctx.font = 'bold 36px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(overlay.badge, STORY_W / 2, STORY_H * 0.72 + 80)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 56px sans-serif'
    ctx.fillText(overlay.label, STORY_W / 2, STORY_H * 0.72 + 160)

    ctx.font = '32px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    ctx.fillText(overlay.tagline, STORY_W / 2, STORY_H * 0.72 + 230)

    ctx.font = '24px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.4)'
    ctx.fillText('SCIE — Students Chapter, IEI', STORY_W / 2, STORY_H * 0.72 + 300)

    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.font = '20px sans-serif'
    ctx.fillText('#AzaadiFest2026 #SCIE #JaiHind', STORY_W / 2, STORY_H - 80)
  }, [overlay])

  const loadImage = (src) => {
    const img = new window.Image()
    img.onload = () => {
      setImage(img)
      drawCard(img)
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
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraOn(true)
      }
    } catch {
      alert('Camera access denied. Please upload a photo instead.')
    }
  }

  const snapPhoto = () => {
    const video = videoRef.current
    if (!video) return
    const tmp = document.createElement('canvas')
    tmp.width = video.videoWidth
    tmp.height = video.videoHeight
    tmp.getContext('2d').drawImage(video, 0, 0)
    loadImage(tmp.toDataURL('image/png'))
    stopCamera()
  }

  const stopCamera = () => {
    const video = videoRef.current
    if (video?.srcObject) {
      video.srcObject.getTracks().forEach((t) => t.stop())
      video.srcObject = null
    }
    setCameraOn(false)
  }

  const selectOverlay = (o) => {
    setOverlay(o)
    setTimeout(() => drawCard(image), 50)
  }

  const download = () => {
    drawCard(image)
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `tricolor-${overlay.id}-scie.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    addScore('photobooth', 20)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 justify-center">
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => fileRef.current?.click()}
          className="flex items-center gap-2 px-5 py-3 rounded-xl glass-dark text-navy font-semibold hover:glow-saffron">
          <Upload className="w-5 h-5" /> Upload Selfie
        </motion.button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        {!cameraOn ? (
          <motion.button whileTap={{ scale: 0.95 }} onClick={startCamera}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-navy text-white font-semibold">
            <Camera className="w-5 h-5" /> Snap from Camera
          </motion.button>
        ) : (
          <motion.button whileTap={{ scale: 0.95 }} onClick={snapPhoto}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald text-white font-semibold animate-pulse">
            <Camera className="w-5 h-5" /> Capture!
          </motion.button>
        )}
      </div>

      {cameraOn && (
        <div className="flex justify-center">
          <video ref={videoRef} autoPlay playsInline className="rounded-2xl max-w-xs w-full mirror" style={{ transform: 'scaleX(-1)' }} />
        </div>
      )}

      <div className="flex flex-wrap gap-2 justify-center">
        {OVERLAYS.map((o) => (
          <button key={o.id} onClick={() => selectOverlay(o)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              overlay.id === o.id ? 'text-white shadow-lg' : 'glass-dark text-navy hover:glow-emerald'
            }`}
            style={overlay.id === o.id ? { backgroundColor: o.accent } : {}}>
            {o.label}
          </button>
        ))}
      </div>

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

        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={download}
          className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-saffron to-saffron/80 text-white font-semibold shadow-lg shadow-saffron/30">
          <Download className="w-5 h-5" /> Download Story Card
        </motion.button>
        <p className="text-xs text-navy/40">1080×1920 · Ready for Instagram Story / WhatsApp Status</p>
      </div>
    </div>
  )
}
