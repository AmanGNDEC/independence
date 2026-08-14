import { motion } from 'framer-motion'
import { Flag, Heart, MapPin } from 'lucide-react'

const TEAM = [
  { name: 'Krishan Kumar', role: 'Convenor' },
  { name: 'Kunal Joshi', role: 'Co-Convenor' },
  { name: 'Amanveer Singh', role: 'Event Coordinator' },
  { name: 'Harshit Dutta', role: 'Tech Head' },
  { name: 'Kunwarpartap Singh', role: 'Secretary' },
  { name: 'Akshay Chopra', role: 'Social Media Head' },
]

export default function Footer() {
  return (
    <footer className="relative mt-16 border-t border-navy/10">
      <div className="h-1 bg-gradient-to-r from-saffron via-white to-emerald" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Flag className="w-5 h-5 text-saffron" />
              <h3 className="font-display font-bold text-navy">SCIE — IEI</h3>
            </div>
            <p className="text-sm text-navy/60 leading-relaxed">
              Students' Chapter of the Institution of Engineers (India) at Guru Nanak Dev Engineering College, Ludhiana.
              The oldest club of our college — empowering engineers through innovation, competitions, and community since day one.
            </p>
          </div>

          <div>
            <h4 className="font-display font-semibold text-navy mb-3">Location & Connect</h4>
            <ul className="space-y-3 text-sm text-navy/70">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald shrink-0 mt-0.5" />
                <span>Guru Nanak Dev Engineering College, Ludhiana</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-base">📸</span>
                <a
                  href="https://instagram.com/scie_gndec"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-navy hover:text-emerald transition-colors"
                >
                  @scie_gndec on Instagram
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-navy mb-3">Team SCIE</h4>
            <ul className="space-y-1.5 text-sm text-navy/70">
              {TEAM.map(({ name, role }) => (
                <li key={role}>
                  <span className="font-medium text-navy">{name}</span>
                  <span className="text-navy/50"> — {role}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-navy/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass glow-saffron text-sm font-medium text-navy text-center"
          >
            <Heart className="w-4 h-4 text-saffron fill-saffron" />
            Designed with ❤️ for College Freshers
          </motion.div>
          <p className="text-xs text-navy/40 text-center">© 2026 SCIE — IEI · Azaadi Fest · GNDEC Ludhiana</p>
        </div>
      </div>
    </footer>
  )
}
