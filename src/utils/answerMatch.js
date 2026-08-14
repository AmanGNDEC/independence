function normalizeAnswer(str) {
  if (!str) return ''
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
}

// Normalize common Hinglish / Indian transliteration phonetic variations
function phoneticNormalize(str) {
  return normalizeAnswer(str)
    .replace(/dh/g, 'd')
    .replace(/th/g, 't')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/ph/g, 'f')
    .replace(/sh/g, 's')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/w/g, 'v')
    .replace(/q/g, 'k')
    .replace(/z/g, 'j')
}

function levenshtein(a, b) {
  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    }
  }
  return dp[m][n]
}

function isCloseMatch(input, target) {
  const a = normalizeAnswer(input)
  const b = normalizeAnswer(target)
  if (!a || !b) return false

  // 1. Exact match
  if (a === b) return true

  // 2. Phonetic equivalence (e.g. gandi vs gandhi, lal kila vs lal qila)
  const pa = phoneticNormalize(a)
  const pb = phoneticNormalize(b)
  if (pa === pb) return true

  // 3. Substring / containment check (e.g. "mahatma gandhi" contains "gandhi", "gandhi" in "mahatma gandhi")
  if (a.includes(b) || b.includes(a) || pa.includes(pb) || pb.includes(pa)) {
    return true
  }

  // 4. Token overlap (e.g. "mahatma gandi" -> tokens ["mahatma", "gandi"] matching "gandhi")
  const aTokens = a.split(' ')
  const bTokens = b.split(' ')
  const pATokens = pa.split(' ')
  const pBTokens = pb.split(' ')

  const tokenMatched = aTokens.some((at) =>
    bTokens.some((bt) => {
      if (at === bt) return true
      const maxL = Math.max(at.length, bt.length)
      if (maxL >= 4 && levenshtein(at, bt) <= 2) return true
      if (maxL >= 3 && levenshtein(at, bt) <= 1) return true
      return false
    })
  ) || pATokens.some((at) =>
    pBTokens.some((bt) => {
      if (at === bt) return true
      const maxL = Math.max(at.length, bt.length)
      if (maxL >= 3 && levenshtein(at, bt) <= 1) return true
      return false
    })
  )

  if (tokenMatched) return true

  // 5. Full string Levenshtein distance
  const maxLen = Math.max(a.length, b.length)
  const dist = levenshtein(a, b)
  const pDist = levenshtein(pa, pb)
  const threshold = maxLen <= 4 ? 1 : maxLen <= 9 ? 2 : 3

  return dist <= threshold || pDist <= threshold
}

export function checkAnswer(input, question) {
  const candidates = [question.answer, ...(question.aliases || [])]
  return candidates.some((c) => isCloseMatch(input, c))
}

export function getMatchQuality(input, question) {
  const candidates = [question.answer, ...(question.aliases || [])]
  const a = normalizeAnswer(input)
  for (const c of candidates) {
    const b = normalizeAnswer(c)
    if (a === b) return 'exact'
  }
  for (const c of candidates) {
    if (isCloseMatch(input, c)) return 'close'
  }
  return 'wrong'
}

