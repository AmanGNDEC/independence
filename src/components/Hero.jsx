import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import PatangBaazi from './zones/PatangBaazi'
import DesiDecode from './zones/DesiDecode'
import Photobooth from './zones/Photobooth'
import TimeCapsule from './zones/TimeCapsule'

const TABS = [
  { id: 'patang', label: 'Skyline Drift', emoji: '🛸', desc: '30-second sky battle' },
  { id: 'decode', label: 'Meme Matrix', emoji: '🧠', desc: 'Speed-run India trivia' },
  { id: 'photo', label: 'Aura Lab', emoji: '🪩', desc: 'Create your flex card' },
  { id: 'capsule', label: 'Vision Vault', emoji: '🔮', desc: 'Drop a note for 2047' },
]

const ZONE_COMPONENTS = {
  patang: PatangBaazi,
  decode: DesiDecode,
  photo: Photobooth,
  capsule: TimeCapsule,
}

export default function Hero() {
  const [activeTab, setActiveTab] = useState('patang')
  const ActiveZone = ZONE_COMPONENTS[activeTab]

  return (
    <section className="relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-[10px] sm:text-xs uppercase tracking-[0.22em] text-emerald mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse" /> Live / Freshers 2026
          </div>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold text-navy leading-tight mb-3">
            <span className="text-gradient-tricolor">FREEDOM.FWD</span>
          </h1>
          <p className="text-lg sm:text-xl text-navy/70 font-medium">
            India’s next-gen Independence Day playground.
          </p>
          <p className="text-sm text-navy/50 mt-2">Four drops. One leaderboard. Maximum main-character energy.</p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 px-1">
          {TABS.map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-3 sm:px-5 py-2 sm:py-3 rounded-2xl text-xs sm:text-base font-semibold transition-all ${
                activeTab === tab.id
                  ? 'text-navy shadow-lg'
                  : 'glass-dark text-navy/70 hover:text-navy'
              }`}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-saffron via-[#ffe2a3] to-emerald"
                  transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                />
              )}
              <span className="relative flex items-center gap-1 sm:gap-2">
                <span className="text-base sm:text-lg">{tab.emoji}</span>
                <span className="hidden min-[400px]:inline">{tab.label}</span>
              </span>
            </motion.button>
          ))}
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="scanline glass rounded-2xl sm:rounded-3xl p-4 sm:p-8 min-h-[360px] sm:min-h-[400px] shadow-2xl relative"
        >
          <div className="mb-6 text-center">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-navy">
              {TABS.find((t) => t.id === activeTab)?.emoji}{' '}
              {TABS.find((t) => t.id === activeTab)?.label}
            </h2>
            <p className="text-sm text-navy/50">{TABS.find((t) => t.id === activeTab)?.desc}</p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <ActiveZone />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
