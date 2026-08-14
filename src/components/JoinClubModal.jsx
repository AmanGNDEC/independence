import { motion, AnimatePresence } from 'framer-motion'
import { X, Sparkles } from 'lucide-react'

const PERKS = [
  'Inter-college competitions & hackathons',
  'Mentorship from senior engineers & alumni',
  'IEI membership benefits & certifications',
  'Project funding & lab access support',
]

export default function JoinClubModal({ open, onClose }) {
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
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="glass w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-5 h-5 text-saffron" />
                  <span className="text-xs font-semibold text-emerald uppercase tracking-wider">SCIE Membership</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-navy">Join SCIE — IEI</h2>
                <p className="text-sm text-navy/60 mt-1">
                  The oldest club of GNDEC Ludhiana — engineer your future with us
                </p>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-navy/5 text-navy/50 hover:text-navy transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <h3 className="font-display font-semibold text-navy mb-3">Club Perks</h3>
              <ul className="space-y-2">
                {PERKS.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-sm text-navy/80">
                    <span className="text-emerald mt-0.5">✦</span>
                    {perk}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display font-semibold text-navy mb-3">Connect With Us</h3>
              <a
                href="https://instagram.com/scie_gndec"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl glass-dark text-navy font-medium hover:glow-saffron transition-all text-sm"
              >
                <span className="text-lg">📸</span>
                @scie_gndec on Instagram
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
