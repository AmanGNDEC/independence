import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, X } from 'lucide-react'
import { useScore } from '../context/ScoreContext'

const BRANCHES = ['CSE', 'ECE', 'ME', 'EE', 'CE', 'IT', 'AI/ML', 'Other']

export default function PlayerPrompt({ open, onClose }) {
  const { registerPlayer } = useScore()
  const [name, setName] = useState('')
  const [branch, setBranch] = useState('CSE')

  const submit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    registerPlayer(name.trim(), branch)
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-navy/40 backdrop-blur-sm"
        >
          <motion.form
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onSubmit={submit}
            className="glass w-full max-w-sm rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-saffron" />
                <h3 className="font-display font-bold text-navy">Join Leaderboard</h3>
              </div>
              <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-navy/5 text-navy/40">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-navy/60 mb-4">Enter your details to appear on the live scoreboard.</p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
              className="w-full px-4 py-3 rounded-xl glass-dark text-navy mb-3 focus:outline-none focus:ring-2 focus:ring-emerald/40"
            />
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full px-4 py-3 rounded-xl glass-dark text-navy mb-4 focus:outline-none focus:ring-2 focus:ring-emerald/40"
            >
              {BRANCHES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald text-white font-semibold"
            >
              Let's Go! 🚀
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
