import { useCallback, useRef } from 'react'
import { useGameStore } from '../store/gameStore'
import { setMutePref } from '../utils/storage'

export type SoundKey = 'wind' | 'ding-common' | 'ding-rare' | 'ding-legendary' | 'storm' | 'victory'

// Placeholder until audio assets land in /src/assets/audio/
// Each method is a no-op that logs in dev. Swap with real AudioContext logic when files arrive.
export function useAudioManager() {
  const isMuted = useGameStore((s) => s.isMuted)
  const setMuted = useGameStore((s) => s.setMuted)
  const loopRef = useRef<AudioBufferSourceNode | null>(null)

  const play = useCallback(
    (key: SoundKey) => {
      if (isMuted) return
      if (import.meta.env.DEV) console.log(`[Audio] play: ${key}`)
      // TODO: AudioContext.decodeAudioData from /src/assets/audio/${key}.mp3
    },
    [isMuted]
  )

  const startLoop = useCallback(
    (key: SoundKey) => {
      if (isMuted) return
      if (import.meta.env.DEV) console.log(`[Audio] loop start: ${key}`)
      // TODO: loopRef.current = create looping source
    },
    [isMuted]
  )

  const stopLoop = useCallback(() => {
    loopRef.current?.stop()
    loopRef.current = null
  }, [])

  const toggleMute = useCallback(() => {
    const next = !isMuted
    setMuted(next)
    setMutePref(next)
    if (next) stopLoop()
  }, [isMuted, setMuted, stopLoop])

  return { play, startLoop, stopLoop, toggleMute, isMuted }
}
