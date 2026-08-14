import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Rocket, Download, Sparkles } from 'lucide-react'
import { useScore } from '../../context/ScoreContext'

const BRANCHES = ['CSE', 'ECE', 'ME', 'EE', 'CE', 'IT', 'AI/ML', 'Other']

function generateId() {
  return 'SCIE-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase()
}

export default function TimeCapsule() {
  const { registerPlayer, addScore } = useScore()
  const canvasRef = useRef(null)
  const [form, setForm] = useState({ name: '', branch: 'CSE', prediction: '' })
  const [generated, setGenerated] = useState(false)
  const [passId, setPassId] = useState('')

  const drawPass = (data, id) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = 1080, H = 1350
    canvas.width = W
    canvas.height = H

    const bg = ctx.createLinearGradient(0, 0, W, H)
    bg.addColorStop(0, '#0a0a2e')
    bg.addColorStop(0.4, '#000080')
    bg.addColorStop(0.7, '#1a0060')
    bg.addColorStop(1, '#0a2e0a')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`
      ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2)
    }

    ctx.strokeStyle = 'rgba(255,153,51,0.4)'
    ctx.lineWidth = 2
    ctx.strokeRect(40, 40, W - 80, H - 80)

    ctx.strokeStyle = 'rgba(19,136,8,0.3)'
    ctx.strokeRect(50, 50, W - 100, H - 100)

    ctx.fillStyle = 'rgba(255,255,255,0.06)'
    ctx.beginPath()
    ctx.roundRect(60, 60, W - 120, H - 120, 20)
    ctx.fill()

    ctx.fillStyle = '#FF9933'
    ctx.font = 'bold 28px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('🇮🇳 INDIA @ 2047', W / 2, 130)

    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.font = '20px sans-serif'
    ctx.fillText('TIME CAPSULE DIGITAL PASS', W / 2, 170)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 64px sans-serif'
    ctx.fillText(data.name, W / 2, 280)

    ctx.font = '32px sans-serif'
    ctx.fillStyle = '#138808'
    ctx.fillText(data.branch, W / 2, 340)

    ctx.strokeStyle = 'rgba(255,153,51,0.5)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(120, 380)
    ctx.lineTo(W - 120, 380)
    ctx.stroke()

    ctx.font = 'italic 28px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    const words = data.prediction.split(' ')
    let line = '', y = 440
    words.forEach((word) => {
      const test = line + word + ' '
      if (ctx.measureText(test).width > W - 200) {
        ctx.fillText(`"${line.trim()}"`, W / 2, y)
        line = word + ' '
        y += 40
      } else {
        line = test
      }
    })
    if (line) ctx.fillText(`"${line.trim()}"`, W / 2, y)

    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.font = '18px monospace'
    ctx.fillText(`ID: ${id}`, W / 2, H - 200)

    ctx.fillStyle = 'rgba(255,153,51,0.8)'
    ctx.font = 'bold 22px sans-serif'
    ctx.fillText('SEALED FOR 2047 · SCIE — IEI', W / 2, H - 140)

    ctx.fillStyle = 'rgba(255,255,255,0.2)'
    ctx.font = '16px sans-serif'
    ctx.fillText('Azaadi Fest 2026 · Students Chapter', W / 2, H - 100)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.prediction.trim()) return
    const id = generateId()
    setPassId(id)
    registerPlayer(form.name.trim(), form.branch)
    setGenerated(true)
    addScore('capsule', 50)
    setTimeout(() => drawPass(form, id), 100)
  }

  const download = () => {
    drawPass(form, passId)
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `india-2047-${form.name.replace(/\s/g, '-')}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  if (generated) {
    return (
      <div className="flex flex-col items-center gap-6">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="flex items-center gap-2 text-emerald font-semibold">
          <Sparkles className="w-5 h-5" /> Your Time Capsule is Sealed!
        </motion.div>

        <div className="relative rounded-2xl overflow-hidden shadow-2xl glow-emerald" style={{ width: 320, height: 400 }}>
          <canvas ref={canvasRef} className="w-full h-full" style={{ width: 320, height: 400 }} />
        </div>

        <p className="text-xs font-mono text-navy/40">{passId}</p>

        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={download}
          className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-navy to-navy/80 text-white font-semibold shadow-lg">
          <Download className="w-5 h-5" /> Download Digital Pass
        </motion.button>

        <button onClick={() => setGenerated(false)} className="text-sm text-navy/50 hover:text-navy underline">
          Create another capsule
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-5">
      <div className="text-center mb-6">
        <Rocket className="w-10 h-10 text-navy mx-auto mb-2 animate-float" />
        <p className="text-navy/60 text-sm">Seal your vision for India @ 2047 in a holographic digital pass</p>
      </div>

      <div>
        <label className="block text-sm font-semibold text-navy mb-1.5">Your Name</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Enter your name"
          required
          className="w-full px-4 py-3 rounded-xl glass-dark text-navy placeholder:text-navy/30 focus:outline-none focus:ring-2 focus:ring-navy/30"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-navy mb-1.5">Branch</label>
        <select
          value={form.branch}
          onChange={(e) => setForm({ ...form, branch: e.target.value })}
          className="w-full px-4 py-3 rounded-xl glass-dark text-navy focus:outline-none focus:ring-2 focus:ring-navy/30"
        >
          {BRANCHES.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-navy mb-1.5">Your 2047 Prediction (2 lines)</label>
        <textarea
          value={form.prediction}
          onChange={(e) => setForm({ ...form, prediction: e.target.value.slice(0, 200) })}
          placeholder="India will become a global tech leader with..."
          required
          rows={3}
          maxLength={200}
          className="w-full px-4 py-3 rounded-xl glass-dark text-navy placeholder:text-navy/30 focus:outline-none focus:ring-2 focus:ring-navy/30 resize-none"
        />
        <p className="text-xs text-navy/30 mt-1 text-right">{form.prediction.length}/200</p>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-saffron via-white to-emerald text-navy font-display font-bold text-lg shadow-lg hover:shadow-xl transition-shadow"
      >
        🔮 Generate Holographic Pass
      </motion.button>
    </form>
  )
}
