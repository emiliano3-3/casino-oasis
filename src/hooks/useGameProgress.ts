import { useCallback } from 'react'
import { useGameStore } from '../store/gameStore'
import { useAnalytics } from './useAnalytics'

export function useGameProgress() {
  const store = useGameStore()
  const { track } = useAnalytics()

  const elapsed = () => Date.now() - (store.startTime ?? Date.now())

  const startGame = useCallback(() => {
    store.startGame()
    track('funnel_started')
  }, [store, track])

  const completeStage1 = useCallback(() => {
    store.addKey()
    store.advanceToStage(2)
    track('stage_1_completed', { time_ms: elapsed() })
  }, [store, track])

  const clickMirage = useCallback(() => {
    store.setMirageClicked()
    track('mirage_clicked', { time_ms: elapsed() })
  }, [store, track])

  const completeStage2 = useCallback(() => {
    store.addKey()
    store.advanceToStage(3)
    track('stage_2_completed', { time_ms: elapsed() })
  }, [store, track])

  const stormFailed = useCallback(() => {
    track('storm_failed', { time_ms: elapsed() })
  }, [track])

  const completeStage3 = useCallback(() => {
    store.addKey()
    store.advanceToStage(4)
    track('stage_3_completed', { time_ms: elapsed() })
  }, [store, track])

  const openChat = useCallback(() => {
    track('chat_opened', {
      llaves: store.keys,
      tiempo_juego: elapsed(),
      espejismo_clickeado: store.mirageClicked,
    })
  }, [store, track])

  return {
    stage: store.stage,
    keys: store.keys,
    mirageClicked: store.mirageClicked,
    isMuted: store.isMuted,
    subtitlesEnabled: store.subtitlesEnabled,
    startGame,
    completeStage1,
    clickMirage,
    completeStage2,
    stormFailed,
    completeStage3,
    openChat,
    setMuted: store.setMuted,
    toggleSubtitles: store.toggleSubtitles,
  }
}
