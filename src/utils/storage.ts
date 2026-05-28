const SESSION_TTL_MS = 30 * 60 * 1000

export function saveSession<T extends { generatedAt: number }>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {}
}

export function loadSession<T extends { generatedAt: number }>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const data: T = JSON.parse(raw)
    if (Date.now() - data.generatedAt > SESSION_TTL_MS) {
      localStorage.removeItem(key)
      return null
    }
    return data
  } catch {
    return null
  }
}

export function clearSession(key: string) {
  try { localStorage.removeItem(key) } catch {}
}

// Abuse prevention: track completed sessions in the last 24h
export function hasCompletedRecently(): boolean {
  try {
    const ts = localStorage.getItem('oasis-last-completion')
    if (!ts) return false
    return Date.now() - parseInt(ts, 10) < 24 * 60 * 60 * 1000
  } catch {
    return false
  }
}

export function markCompletion() {
  try { localStorage.setItem('oasis-last-completion', Date.now().toString()) } catch {}
}

export function getMutePref(): boolean {
  try { return localStorage.getItem('oasis-muted') === '1' } catch { return false }
}

export function setMutePref(v: boolean) {
  try { localStorage.setItem('oasis-muted', v ? '1' : '0') } catch {}
}

export function getSubtitlesPref(): boolean {
  try { return localStorage.getItem('oasis-subtitles') === '1' } catch { return false }
}

export function setSubtitlesPref(v: boolean) {
  try { localStorage.setItem('oasis-subtitles', v ? '1' : '0') } catch {}
}
