import { useRef, useEffect, useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { Play, RotateCcw, Trophy, Timer, Zap } from 'lucide-react'
import { useScore } from '../../context/ScoreContext'
import PlayerPrompt from '../PlayerPrompt'

const GAME_DURATION = 30
const CANVAS_W = 600
const CANVAS_H = 400

const KITE_COLORS = [
  { fill: '#64748b', stroke: '#334155' }, // Slate grey
  { fill: '#ef4444', stroke: '#991b1b' }, // Crimson
  { fill: '#8b5cf6', stroke: '#5b21b6' }, // Violet
  { fill: '#06b6d4', stroke: '#0e7490' }, // Cyan
  { fill: '#f59e0b', stroke: '#b45309' }, // Amber
  { fill: '#ec4899', stroke: '#9d174d' }, // Pink
  { fill: '#10b981', stroke: '#047857' }, // Emerald
  { fill: '#3b82f6', stroke: '#1d4ed8' }, // Cobalt
]

function drawKite(ctx, x, y, size, isPlayer, colorStyle) {
  ctx.save()
  ctx.translate(x, y)

  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.lineTo(size * 0.6, 0)
  ctx.lineTo(0, size * 0.3)
  ctx.lineTo(-size * 0.6, 0)
  ctx.closePath()

  if (isPlayer) {
    const grad = ctx.createLinearGradient(-size, -size, size, size)
    grad.addColorStop(0, '#FF9933')
    grad.addColorStop(0.5, '#FFFFFF')
    grad.addColorStop(1, '#138808')
    ctx.fillStyle = grad
  } else {
    ctx.fillStyle = colorStyle?.fill || '#64748b'
  }
  ctx.fill()
  ctx.strokeStyle = isPlayer ? '#000080' : (colorStyle?.stroke || '#475569')
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(0, size * 0.3)
  ctx.quadraticCurveTo(5, size * 1.5, 0, size * 2.5)
  ctx.strokeStyle = isPlayer ? '#000080' : (colorStyle?.stroke || '#475569')
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.restore()
}

function drawCloud(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(71, 85, 105, 0.7)'
  ctx.beginPath()
  ctx.ellipse(x, y, w * 0.4, h * 0.35, 0, 0, Math.PI * 2)
  ctx.ellipse(x + w * 0.25, y - h * 0.1, w * 0.35, h * 0.3, 0, 0, Math.PI * 2)
  ctx.ellipse(x + w * 0.5, y, w * 0.38, h * 0.32, 0, 0, Math.PI * 2)
  ctx.fill()
}

export default function PatangBaazi() {
  const canvasRef = useRef(null)
  const gameRef = useRef(null)
  const { setZoneScore, playerName } = useScore()
  const [playing, setPlaying] = useState(false)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('patang-hs') || 0))
  const [gameOver, setGameOver] = useState(false)
  const [kheech, setKheech] = useState(false)
  const [dheel, setDheel] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)

  const initGame = useCallback(() => {
    const state = {
      player: { x: CANVAS_W / 2, y: CANVAS_H - 80, vx: 0, vy: -2, size: 28 },
      opponents: Array.from({ length: 8 }, (_, i) => ({
        x: 50 + i * 65,
        y: 40 + Math.random() * 120,
        vx: (Math.random() - 0.5) * 3.5,
        vy: 0.8 + Math.random() * 2,
        size: 20 + Math.floor(Math.random() * 6),
        color: KITE_COLORS[i % KITE_COLORS.length],
        alive: true,
      })),
      clouds: Array.from({ length: 5 }, (_, i) => ({
        x: i * 140,
        y: 100 + Math.random() * 150,
        w: 70 + Math.random() * 30,
        h: 40 + Math.random() * 20,
        vx: 0.5 + Math.random() * 1,
      })),
      keys: { up: false, down: false, left: false, right: false },
      score: 0,
      frame: 0,
    }
    gameRef.current = state
    return state
  }, [])

  const endGame = useCallback((finalScore) => {
    setPlaying(false)
    setGameOver(true)
    setScore(finalScore)
    setZoneScore('patang', finalScore)
    if (finalScore > 0 && !playerName) setShowPrompt(true)
    if (finalScore > highScore) {
      setHighScore(finalScore)
      localStorage.setItem('patang-hs', String(finalScore))
    }
  }, [highScore, setZoneScore, playerName])

  useEffect(() => {
    if (!playing) return

    const state = gameRef.current || initGame()
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId

    const loop = () => {
      state.frame++
      const { player, opponents, clouds, keys } = state

      let ax = 0, ay = 0
      if (keys.left) ax -= 0.4
      if (keys.right) ax += 0.4
      if (keys.up || kheech) ay -= 0.5
      if (keys.down || dheel) ay += 0.3

      player.vx += ax
      player.vy += ay
      player.vx *= 0.92
      player.vy *= 0.95
      player.vy -= 0.08

      player.x += player.vx
      player.y += player.vy
      player.x = Math.max(30, Math.min(CANVAS_W - 30, player.x))
      player.y = Math.max(40, Math.min(CANVAS_H - 40, player.y))

      clouds.forEach((c) => {
        c.x += c.vx
        if (c.x > CANVAS_W + 50) c.x = -80
      })

      opponents.forEach((opp, i) => {
        if (!opp.alive) {
          // Respawn cut kite after a brief moment from top or sides
          if (state.frame % 90 === 0 && Math.random() > 0.4) {
            opp.alive = true
            opp.x = Math.random() > 0.5 ? 20 : CANVAS_W - 20
            opp.y = 30 + Math.random() * 100
            opp.vx = (Math.random() - 0.5) * 3.5
            opp.vy = 0.8 + Math.random() * 2
            opp.color = KITE_COLORS[i % KITE_COLORS.length]
          }
          return
        }
        opp.x += opp.vx
        opp.y += opp.vy
        if (opp.x < 30 || opp.x > CANVAS_W - 30) opp.vx *= -1
        if (opp.y < 30 || opp.y > CANVAS_H * 0.65) opp.vy *= -1

        const dx = player.x - opp.x
        const dy = player.y - opp.y
        const dist = Math.hypot(dx, dy)
        if (dist < player.size + opp.size - 4) {
          if (player.vy < opp.vy - 0.3) {
            opp.alive = false
            state.score += 150
            setScore(state.score)
          } else {
            state.score = Math.max(0, state.score - 25)
            setScore(state.score)
            player.vy = 3
          }
        }
      })

      clouds.forEach((c) => {
        if (
          player.x > c.x - 10 && player.x < c.x + c.w + 10 &&
          player.y > c.y - c.h && player.y < c.y + c.h
        ) {
          state.score = Math.max(0, state.score - 2)
          setScore(state.score)
          player.vy += 0.5
        }
      })

      state.score += 1
      if (state.frame % 30 === 0) setScore(state.score)

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H)

      const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H)
      skyGrad.addColorStop(0, '#111535')
      skyGrad.addColorStop(0.55, '#20245b')
      skyGrad.addColorStop(1, '#302049')
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

      ctx.strokeStyle = 'rgba(124, 241, 205, 0.13)'
      ctx.lineWidth = 1
      for (let x = -400; x < CANVAS_W + 400; x += 38) {
        ctx.beginPath()
        ctx.moveTo(x, CANVAS_H)
        ctx.lineTo(CANVAS_W / 2 + (x - CANVAS_W / 2) * 0.18, CANVAS_H * 0.56)
        ctx.stroke()
      }
      for (let y = CANVAS_H * 0.6; y < CANVAS_H; y += 25) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke()
      }

      clouds.forEach((c) => drawCloud(ctx, c.x, c.y, c.w, c.h))
      opponents.filter((o) => o.alive).forEach((o) => drawKite(ctx, o.x, o.y, o.size, false, o.color))
      drawKite(ctx, player.x, player.y, player.size, true)

      animId = requestAnimationFrame(loop)
    }

    animId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animId)
  }, [playing, kheech, dheel, initGame])

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer)
          endGame(gameRef.current?.score || 0)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [playing, endGame])

  useEffect(() => {
    const handler = (e) => {
      if (!gameRef.current) return
      const k = gameRef.current.keys
      if (e.key === 'ArrowUp') k.up = e.type === 'keydown'
      if (e.key === 'ArrowDown') k.down = e.type === 'keydown'
      if (e.key === 'ArrowLeft') k.left = e.type === 'keydown'
      if (e.key === 'ArrowRight') k.right = e.type === 'keydown'
    }
    window.addEventListener('keydown', handler)
    window.addEventListener('keyup', handler)
    return () => {
      window.removeEventListener('keydown', handler)
      window.removeEventListener('keyup', handler)
    }
  }, [])

  const startGame = () => {
    initGame()
    setScore(0)
    setTimeLeft(GAME_DURATION)
    setGameOver(false)
    setPlaying(true)
    if (!playerName) setShowPrompt(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <div className="glass-dark rounded-xl px-4 py-2 flex items-center gap-2">
            <Zap className="w-4 h-4 text-saffron" />
            <span className="font-display font-bold text-navy">{score}</span>
          </div>
          <div className="glass-dark rounded-xl px-4 py-2 flex items-center gap-2">
            <Timer className="w-4 h-4 text-emerald" />
            <span className="font-display font-bold text-navy">{timeLeft}s</span>
          </div>
          <div className="glass-dark rounded-xl px-4 py-2 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-navy" />
            <span className="text-sm text-navy/60">Best:</span>
            <span className="font-display font-bold text-navy">{highScore}</span>
          </div>
        </div>
        {!playing && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startGame}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-saffron text-white font-semibold shadow-lg shadow-saffron/30"
          >
            {gameOver ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {gameOver ? 'Run It Back' : 'Launch Run'}
          </motion.button>
        )}
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-navy/10 shadow-xl mx-auto max-w-full">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full h-auto block bg-[#171b47]"
        />
        {!playing && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-navy/20 backdrop-blur-[2px]">
            <p className="text-white font-display font-bold text-lg drop-shadow-lg">LOCK IN. OWN THE SKY. 🛸</p>
          </div>
        )}
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy/30 backdrop-blur-sm">
            <p className="text-white font-display font-bold text-2xl mb-1">Game Over!</p>
            <p className="text-saffron font-display text-3xl font-bold">{score} pts</p>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onTouchStart={() => setKheech(true)}
          onTouchEnd={() => setKheech(false)}
          onMouseDown={() => setKheech(true)}
          onMouseUp={() => setKheech(false)}
          onMouseLeave={() => setKheech(false)}
          className={`px-8 py-4 rounded-2xl font-display font-bold text-lg transition-all ${
            kheech ? 'bg-emerald text-white scale-95' : 'glass-dark text-navy hover:glow-emerald'
          }`}
        >
          ⬆ Kheech (Pull)
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onTouchStart={() => setDheel(true)}
          onTouchEnd={() => setDheel(false)}
          onMouseDown={() => setDheel(true)}
          onMouseUp={() => setDheel(false)}
          onMouseLeave={() => setDheel(false)}
          className={`px-8 py-4 rounded-2xl font-display font-bold text-lg transition-all ${
            dheel ? 'bg-saffron text-white scale-95' : 'glass-dark text-navy hover:glow-saffron'
          }`}
        >
          ⬇ Dheel (Release)
        </motion.button>
      </div>
      <p className="text-center text-xs text-navy/40 px-2">Use arrow keys or the control pads · intercept rival flyers · dodge the storm grid</p>
      <PlayerPrompt open={showPrompt} onClose={() => setShowPrompt(false)} />
    </div>
  )
}
