import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { upsertPlayer } from '../utils/leaderboard'

const ScoreContext = createContext(null)

export function ScoreProvider({ children }) {
  const [scores, setScores] = useState({
    patang: 0,
    decode: 0,
    photobooth: 0,
    capsule: 0,
  })
  const [playerName, setPlayerName] = useState('')
  const [playerBranch, setPlayerBranch] = useState('')

  const addScore = useCallback((zone, points) => {
    setScores((prev) => ({ ...prev, [zone]: prev[zone] + points }))
  }, [])

  const setZoneScore = useCallback((zone, points) => {
    setScores((prev) => ({ ...prev, [zone]: points }))
  }, [])

  const registerPlayer = useCallback((name, branch) => {
    if (name?.trim()) setPlayerName(name.trim())
    if (branch?.trim()) setPlayerBranch(branch.trim())
  }, [])

  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0)

  useEffect(() => {
    if (playerName && totalScore > 0) {
      upsertPlayer({ name: playerName, branch: playerBranch, score: totalScore })
    }
  }, [playerName, playerBranch, totalScore])

  return (
    <ScoreContext.Provider value={{
      scores,
      addScore,
      setZoneScore,
      totalScore,
      playerName,
      playerBranch,
      setPlayerName,
      setPlayerBranch,
      registerPlayer,
    }}>
      {children}
    </ScoreContext.Provider>
  )
}

export function useScore() {
  const ctx = useContext(ScoreContext)
  if (!ctx) throw new Error('useScore must be used within ScoreProvider')
  return ctx
}
