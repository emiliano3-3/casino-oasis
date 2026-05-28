import { useCallback } from 'react'
import { useGameStore } from '../store/gameStore'
import { useAnalytics } from './useAnalytics'
import { markCompletion } from '../utils/storage'

export function useGameFlow() {
  const store = useGameStore()
  const { track } = useAnalytics()

  const elapsed = () =>
    store.startTime ? Math.floor((Date.now() - store.startTime) / 1000) : 0

  const startGame = useCallback(() => {
    store.startGame()
    store.setStage(1)
    track('funnel_started', {
      session_id: store.rewardSession?.sessionId,
      utm_source: new URLSearchParams(location.search).get('utm_source'),
    })
  }, [store, track])

  const discoverTreasure = useCallback(
    (id: 1 | 2 | 3) => {
      store.discoverTreasure(id)
      const reward = store.rewardSession?.treasures.find((t) => t.treasureId === id)
      track(`treasure_${id}_discovered`, {
        percentage: reward?.percentage,
        rarity: reward?.rarityTier,
        time_sec: elapsed(),
      })
    },
    [store, track]
  )

  const clickMirage = useCallback(() => {
    store.setMirageClicked()
    track('mirage_clicked', { time_sec: elapsed() })
  }, [store, track])

  const advanceAfterTreasure = useCallback(
    (nextStage: 2 | 3 | 4) => {
      store.setStage(nextStage)
    },
    [store]
  )

  const stormStarted = useCallback(() => {
    track('storm_started', { time_sec: elapsed() })
  }, [track])

  const stormFailed = useCallback(() => {
    store.incrementStormFailures()
    track('storm_failed', {
      failure_count: store.stormFailures + 1,
      time_sec: elapsed(),
    })
  }, [store, track])

  const stormCompleted = useCallback(() => {
    track('storm_completed', { time_sec: elapsed() })
  }, [track])

  const reachOasis = useCallback(() => {
    store.setStage(4)
    const total = store.rewardSession?.treasures.reduce((s, t) => s + t.percentage, 0) ?? 0
    track('oasis_reached', {
      total_pct: total,
      completion_time_sec: elapsed(),
      storm_failures: store.stormFailures,
      mirage_clicked: store.mirageClicked,
    })
  }, [store, track])

  const openChat = useCallback(() => {
    store.setChatPayloadReady()
    markCompletion()
    track('chat_opened', {
      session_id: store.rewardSession?.sessionId,
      total_pct: store.rewardSession?.totalPercentage,
      time_sec: elapsed(),
    })
  }, [store, track])

  return {
    stage: store.stage,
    rewardSession: store.rewardSession,
    discoveredTreasures: store.discoveredTreasures,
    mirageClicked: store.mirageClicked,
    stormFailures: store.stormFailures,
    chatPayloadReady: store.chatPayloadReady,
    isMuted: store.isMuted,
    subtitlesEnabled: store.subtitlesEnabled,
    startGame,
    discoverTreasure,
    clickMirage,
    advanceAfterTreasure,
    stormStarted,
    stormFailed,
    stormCompleted,
    reachOasis,
    openChat,
  }
}
