const STORAGE_KEY = 'azaadi-fest-2026-leaderboard-live'

export function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveLeaderboard(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch (err) {
    console.error('Failed to save leaderboard:', err)
  }
  window.dispatchEvent(new CustomEvent('leaderboard-update'))
}

export function upsertPlayer({ name, branch, score }) {
  if (!name || !name.trim()) return loadLeaderboard()
  const cleanName = name.trim()
  const entries = loadLeaderboard()
  const id = cleanName.toLowerCase().replace(/\s+/g, '-')
  const existing = entries.findIndex((e) => e.id === id)
  const entry = {
    id,
    name: cleanName,
    branch: branch || '—',
    score: Number(score) || 0,
    updatedAt: Date.now(),
  }
  if (existing >= 0) {
    if (entry.score >= entries[existing].score) {
      entries[existing] = entry
    }
  } else {
    entries.push(entry)
  }
  entries.sort((a, b) => b.score - a.score)
  saveLeaderboard(entries)
  return entries
}

export function subscribeLeaderboard(callback) {
  const handler = () => callback(loadLeaderboard())
  window.addEventListener('leaderboard-update', handler)
  window.addEventListener('storage', handler)
  return () => {
    window.removeEventListener('leaderboard-update', handler)
    window.removeEventListener('storage', handler)
  }
}

