import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Timer, Flame, CheckCircle, XCircle, RotateCcw } from 'lucide-react'
import { TRIVIA_QUESTIONS } from '../../data/trivia'
import { useScore } from '../../context/ScoreContext'
import { checkAnswer, getMatchQuality } from '../../utils/answerMatch'
import PlayerPrompt from '../PlayerPrompt'

const QUESTION_TIME = 15

export default function DesiDecode() {
  const { setZoneScore, playerName } = useScore()
  const [started, setStarted] = useState(false)
  const [qIndex, setQIndex] = useState(0)
  const [input, setInput] = useState('')
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME)
  const [streak, setStreak] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [feedbackNote, setFeedbackNote] = useState('')
  const [finished, setFinished] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)

  const question = TRIVIA_QUESTIONS[qIndex]

  const fireConfetti = () => {
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#FF9933', '#FFFFFF', '#138808', '#000080'] })
  }

  const nextQuestion = useCallback((wasCorrect, points, note = '') => {
    setFeedback(wasCorrect ? 'correct' : 'wrong')
    setFeedbackNote(note)
    if (wasCorrect) {
      setStreak((st) => {
        const newStreak = st + 1
        if (newStreak === TRIVIA_QUESTIONS.length) fireConfetti()
        if (newStreak >= 3 && newStreak % 3 === 0) fireConfetti()
        return newStreak
      })
    } else {
      setStreak(0)
    }

    setTimeout(() => {
      setFeedback(null)
      setFeedbackNote('')
      setInput('')
      setScore((s) => {
        const newScore = wasCorrect ? s + points : s
        if (qIndex + 1 >= TRIVIA_QUESTIONS.length) {
          setFinished(true)
          setZoneScore('decode', newScore)
          if (!playerName && newScore > 0) setShowPrompt(true)
        }
        return newScore
      })
      if (qIndex + 1 < TRIVIA_QUESTIONS.length) {
        setQIndex((i) => i + 1)
        setTimeLeft(QUESTION_TIME)
      }
    }, 1200)
  }, [qIndex, setZoneScore, playerName])

  useEffect(() => {
    if (!started || finished || feedback) return
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer)
          nextQuestion(false, 0)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [started, finished, feedback, qIndex, nextQuestion])

  const submit = () => {
    if (feedback || !input.trim()) return
    const quality = getMatchQuality(input, question)
    const correct = quality !== 'wrong'
    const multiplier = Math.min(streak + 1, 5)
    const points = correct ? 100 * multiplier + timeLeft * 5 : 0
    const note = quality === 'close' ? 'Close enough — sahi jawab!' : ''
    nextQuestion(correct, points, note)
  }

  const reset = () => {
    setStarted(false)
    setQIndex(0)
    setInput('')
    setTimeLeft(QUESTION_TIME)
    setStreak(0)
    setScore(0)
    setFeedback(null)
    setFeedbackNote('')
    setFinished(false)
  }

  const start = () => {
    reset()
    setStarted(true)
    if (!playerName) setShowPrompt(true)
  }

  if (!started) {
    return (
      <>
        <div className="text-center py-8 sm:py-12">
          <p className="text-5xl sm:text-6xl mb-4">🧩</p>
          <h3 className="font-display text-xl font-bold text-navy mb-2">Desi Decode</h3>
          <p className="text-navy/60 mb-6 max-w-md mx-auto px-4 text-sm sm:text-base">10 emoji puzzles · 15 seconds each · Build streaks for bonus points!</p>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={start}
            className="px-8 py-3 rounded-xl bg-emerald text-white font-semibold shadow-lg shadow-emerald/30">
            Start Decoding
          </motion.button>
        </div>
        <PlayerPrompt open={showPrompt} onClose={() => setShowPrompt(false)} />
      </>
    )
  }

  if (finished) {
    return (
      <>
        <div className="text-center py-8 sm:py-12">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-5xl sm:text-6xl mb-4">🏆</motion.div>
          <h3 className="font-display text-2xl font-bold text-navy mb-2">Quiz Complete!</h3>
          <p className="font-display text-3xl sm:text-4xl font-bold text-gradient-tricolor mb-4">{score} pts</p>
          <p className="text-navy/60 mb-6">Final streak: {streak}</p>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={reset}
            className="flex items-center gap-2 mx-auto px-6 py-3 rounded-xl glass-dark text-navy font-semibold">
            <RotateCcw className="w-4 h-4" /> Play Again
          </motion.button>
        </div>
        <PlayerPrompt open={showPrompt} onClose={() => setShowPrompt(false)} />
      </>
    )
  }

  return (
    <>
      <div className="max-w-lg mx-auto space-y-4 sm:space-y-6 px-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 glass-dark rounded-xl px-2.5 sm:px-3 py-2">
            <Flame className={`w-4 h-4 ${streak >= 3 ? 'text-saffron' : 'text-navy/40'}`} />
            <span className="font-display font-bold text-navy text-sm sm:text-base">×{streak || 1}</span>
          </div>
          <div className="flex items-center gap-1.5 glass-dark rounded-xl px-2.5 sm:px-3 py-2">
            <Timer className={`w-4 h-4 ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-emerald'}`} />
            <span className="font-display font-bold text-navy text-sm sm:text-base">{timeLeft}s</span>
          </div>
          <span className="text-xs sm:text-sm text-navy/50">{qIndex + 1}/{TRIVIA_QUESTIONS.length}</span>
        </div>

        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-saffron via-white to-emerald rounded-3xl opacity-30 blur-sm" />
          <div className="relative glass rounded-3xl p-6 sm:p-8 text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={qIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <p className="text-4xl sm:text-6xl mb-4 leading-tight">{question.emoji}</p>
                <p className="text-xs sm:text-sm text-navy/50 italic">{question.hint}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Type your answer..."
            disabled={!!feedback}
            className="flex-1 min-w-0 px-3 sm:px-4 py-3 rounded-xl glass-dark text-navy placeholder:text-navy/30 focus:outline-none focus:ring-2 focus:ring-emerald/40 font-medium text-sm sm:text-base"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={submit}
            disabled={!!feedback}
            className="px-5 sm:px-6 py-3 rounded-xl bg-navy text-white font-semibold disabled:opacity-50 shrink-0"
          >
            Go
          </motion.button>
        </div>

        <div className="min-h-8 flex items-center justify-center px-2">
          <AnimatePresence>
            {feedback === 'correct' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-0.5 text-emerald font-semibold text-sm sm:text-base text-center">
                <span className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  {feedbackNote || 'Sahi jawab!'} +{100 * Math.min(streak + 1, 5) + timeLeft * 5} pts
                </span>
              </motion.div>
            )}
            {feedback === 'wrong' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2 text-red-500 font-semibold text-sm sm:text-base text-center">
                <XCircle className="w-5 h-5 shrink-0" /> Answer: {question.answer}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-1 justify-center flex-wrap">
          {TRIVIA_QUESTIONS.map((_, i) => (
            <div key={i} className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-colors ${i < qIndex ? 'bg-emerald' : i === qIndex ? 'bg-saffron' : 'bg-navy/15'}`} />
          ))}
        </div>
      </div>
      <PlayerPrompt open={showPrompt} onClose={() => setShowPrompt(false)} />
    </>
  )
}
