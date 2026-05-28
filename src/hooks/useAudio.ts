import { useCallback } from 'react'
import { useGameStore } from '../store/gameStore'

export type SoundKey = 'wind' | 'ding' | 'victory' | 'tension' | 'storm'

// Placeholder until real audio files land in /src/assets/audio/
export function useAudio() {
  const isMuted = useGameStore((s) => s.isMuted)

  const play = useCallback((_key: SoundKey) => {
    if (isMuted) return
    // TODO: load and play from /src/assets/audio/{key}.mp3
  }, [isMuted])

  const playLoop = useCallback((_key: SoundKey): (() => void) => {
    if (isMuted) return () => {}
    // TODO: create looping AudioBufferSource, return cleanup fn
    return () => {}
  }, [isMuted])

  return { play, playLoop }
}
