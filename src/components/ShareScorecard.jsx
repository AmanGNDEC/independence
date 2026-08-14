import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Share2, X, Download, Trophy } from 'lucide-react'
import { useScore } from '../context/ScoreContext'

const ZONE_LABELS = {
  patang: { label: 'Patang Baazi', emoji: '🪁', color: '#FF9933' },
  decode: { label: 'Desi Decode', emoji: '🧩', color: '#138808' },
  photobooth: { label: 'Tricolor Photobooth', emoji: '📸', color: '#000080' },
  capsule: { label: 'India @ 2047', emoji: '🔮', color: '#FF9933' },
}

export default function ShareScorecard({ open, onClose }) {
  const { scores, totalScore, playerName } = useScore()

  const downloadCard = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1350
    const ctx = canvas.getContext('2d')

    const grad = ctx.createLinearGradient(0, 0, 1080, 1350)
    grad.addColorStop(0, '#000080')
    grad.addColorStop(0.5, '#1a1a6e')
    grad.addColorStop(1, '#138808')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 1080, 1350)

    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.fillRect(40, 40, 1000, 1270)

    ctx.fillStyle = '#FF9933'
    ctx.fillRect(40, 40, 1000, 8)
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(40, 48, 1000, 8)
    ctx.fillStyle = '#138808'
    ctx.fillRect(40, 56, 1000, 8)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 48px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('AZAADI FEST 2026', 540, 140)

    ctx.font = '28px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    ctx.fillText('SCIE — IEI Scorecard', 540, 190)

    ctx.font = 'bold 64px sans-serif'
    ctx.fillStyle = '#FF9933'
    ctx.fillText(playerName, 540, 290)

    ctx.font = 'bold 120px sans-serif'
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(totalScore.toLocaleString(), 540, 430)
    ctx.font = '32px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.fillText('TOTAL POINTS', 540, 480)

    let y = 560
    Object.entries(scores).forEach(([key, val]) => {
      const zone = ZONE_LABELS[key]
      ctx.font = '32px sans-serif'
      ctx.fillStyle = zone.color
      ctx.textAlign = 'left'
      ctx.fillText(`${zone.emoji} ${zone.label}`, 100, y)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText(val.toLocaleString(), 980, y)
      y += 70
    })

    ctx.textAlign = 'center'
    ctx.font = '24px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fillText('🇮🇳 Jai Hind · Engineered by SCIE', 540, 1280)

    const link = document.createElement('a')
    link.download = `azaadi-scorecard-${playerName.replace(/\s/g, '-')}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-navy/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-saffron" />
                <h2 className="font-display text-xl font-bold text-navy">Your Scorecard</h2>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-navy/5 text-navy/50">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center mb-6">
              <p className="text-sm text-navy/50 mb-1">{playerName || 'Player'}</p>
              <p className="font-display text-5xl font-bold text-gradient-tricolor">{totalScore.toLocaleString()}</p>
              <p className="text-xs text-navy/40 uppercase tracking-wider mt-1">Total Points</p>
            </div>

            <div className="space-y-3 mb-6">
              {Object.entries(scores).map(([key, val]) => {
                const zone = ZONE_LABELS[key]
                return (
                  <div key={key} className="flex items-center justify-between glass-dark rounded-xl px-4 py-3">
                    <span className="text-sm font-medium text-navy">{zone.emoji} {zone.label}</span>
                    <span className="font-display font-bold text-navy">{val.toLocaleString()}</span>
                  </div>
                )
              })}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={downloadCard}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald to-emerald/80 text-white font-semibold shadow-lg shadow-emerald/25"
            >
              <Download className="w-5 h-5" />
              Download Scorecard PNG
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ShareButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass glow-emerald font-semibold text-navy hover:text-emerald transition-colors"
      >
        <Share2 className="w-5 h-5" />
        Share Your Badge
      </motion.button>
      <ShareScorecard open={open} onClose={() => setOpen(false)} />
    </>
  )
}
