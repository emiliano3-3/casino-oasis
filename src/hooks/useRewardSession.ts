import { useEffect } from 'react'
import { useGameStore } from '../store/gameStore'
import { generateFullSession } from '../utils/rewards'
import { saveSession, loadSession } from '../utils/storage'

const STORAGE_KEY = 'oasis-reward-session'

export function useRewardSession() {
  const { rewardSession, setRewardSession } = useGameStore()

  useEffect(() => {
    if (rewardSession) return

    // Try to restore a session from the last 30 min
    const restored = loadSession(STORAGE_KEY)
    if (restored) {
      setRewardSession(restored as ReturnType<typeof generateFullSession>)
      return
    }

    // Generate a fresh session
    const fresh = generateFullSession()
    saveSession(STORAGE_KEY, fresh)
    setRewardSession(fresh)
  }, [rewardSession, setRewardSession])

  return rewardSession
}
