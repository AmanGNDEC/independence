import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Medal, TrendingUp, Users } from 'lucide-react'
import { useScore } from '../context/ScoreContext'
import { loadLeaderboard, subscribeLeaderboard } from '../utils/leaderboard'

const RANK_COLORS = ['text-saffron', 'text-navy/70', 'text-emerald']

export default function Leaderboard() {
  const { totalScore, playerName } = useScore()
  const [leaders, setLeaders] = useState([])

  useEffect(() => {
    setLeaders(loadLeaderboard())
    return subscribeLeaderboard(setLeaders)
  }, [])

  const playerEntry = leaders.find((e) => e.name === playerName)
  const displayEntries = leaders.slice(0, 10)
  const playerRank = playerEntry ? leaders.findIndex((e) => e.id === playerEntry.id) + 1 : null

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-xl bg-saffron/10">
          <Trophy className="w-6 h-6 text-saffron" />
        </div>
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-navy">Global Leaderboard</h2>
          <p className="text-sm text-navy/50 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Players appear here as they play
          </p>
        </div>
      </div>

      <div className="glass rounded-3xl overflow-hidden overflow-x-auto">
        {displayEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <Users className="w-12 h-12 text-navy/20 mb-4" />
            <p className="font-display font-semibold text-navy mb-1">No players yet!</p>
            <p className="text-sm text-navy/50 max-w-xs">
              Play any zone and enter your name — you'll appear on the board instantly.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-[auto_1fr_auto_auto] gap-x-3 sm:gap-x-4 min-w-[280px] px-3 sm:px-6 py-3 bg-navy/5 text-[10px] sm:text-xs font-semibold text-navy/50 uppercase tracking-wider">
              <span>Rank</span>
              <span>Player</span>
              <span className="hidden sm:block">Branch</span>
              <span className="text-right">Score</span>
            </div>

            <AnimatePresence>
              {displayEntries.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`grid grid-cols-[auto_1fr_auto_auto] gap-x-3 sm:gap-x-4 min-w-[280px] items-center px-3 sm:px-6 py-3 border-t border-navy/5 ${
                    entry.name === playerName ? 'bg-emerald/8 glow-emerald' : i < 3 ? 'bg-saffron/3' : ''
                  }`}
                >
                  <span className={`font-display font-bold text-base sm:text-lg ${RANK_COLORS[i] || 'text-navy/40'}`}>
                    {i < 3 ? <Medal className="w-4 h-4 sm:w-5 sm:h-5 inline" /> : `#${i + 1}`}
                  </span>
                  <span className={`font-semibold truncate text-sm sm:text-base ${entry.name === playerName ? 'text-emerald' : 'text-navy'}`}>
                    {entry.name} {entry.name === playerName && '⭐'}
                  </span>
                  <span className="hidden sm:block text-sm text-navy/50">{entry.branch}</span>
                  <span className="font-display font-bold text-right text-sm sm:text-base text-navy">{entry.score.toLocaleString()}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </>
        )}
      </div>

      {playerRank && playerRank > 10 && (
        <p className="text-center text-sm text-navy/50 mt-3">
          Your rank: <span className="font-bold text-emerald">#{playerRank}</span> · Keep playing to climb!
        </p>
      )}

      {totalScore > 0 && !playerEntry && (
        <p className="text-center text-sm text-saffron mt-3 font-medium">
          Enter your name in India @ 2047 or when prompted to join the leaderboard!
        </p>
      )}
    </section>
  )
}
