import { useState } from 'react'
import { motion } from 'framer-motion'
import { Users } from 'lucide-react'
import JoinClubModal from './JoinClubModal'

export default function Header() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-saffron via-[#ffd99a] to-emerald flex items-center justify-center shrink-0 glow-saffron">
              <span className="text-[#080b25] font-display font-bold text-xs sm:text-sm">SCIE</span>
            </div>
            <div className="min-w-0">
              <p className="text-[9px] sm:text-xs text-navy/50 font-medium uppercase tracking-[0.16em]">A project by</p>
              <p className="text-[11px] sm:text-sm font-display font-semibold text-navy leading-snug">
                SCIE — Students' Chapter, IEI
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-emerald to-[#79b8ff] text-[#080b25] font-semibold text-xs sm:text-sm shadow-lg shadow-emerald/20 transition-shadow shrink-0"
          >
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Join the Club</span>
            <span className="sm:hidden">Join</span>
          </motion.button>
        </div>

        <div className="h-0.5 bg-gradient-to-r from-saffron via-white to-emerald opacity-60" />
      </header>

      <JoinClubModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}
