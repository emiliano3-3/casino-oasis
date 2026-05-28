import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type GameStage = 0 | 1 | 2 | 3 | 4

const SESSION_TTL = 30 * 60 * 1000 // 30 min

interface GameState {
  stage: GameStage
  keys: number
  mirageClicked: boolean
  startTime: number | null
  stageTimestamps: Partial<Record<GameStage, number>>
  isMuted: boolean
  subtitlesEnabled: boolean

  startGame: () => void
  advanceToStage: (s: GameStage) => void
  addKey: () => void
  setMirageClicked: () => void
  setMuted: (v: boolean) => void
  toggleSubtitles: () => void
  reset: () => void
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      stage: 0,
      keys: 0,
      mirageClicked: false,
      startTime: null,
      stageTimestamps: {},
      isMuted: false,
      subtitlesEnabled: false,

      startGame: () =>
        set({ startTime: Date.now(), stage: 1, stageTimestamps: { 0: Date.now() } }),

      advanceToStage: (s) =>
        set((state) => ({
          stage: s,
          stageTimestamps: { ...state.stageTimestamps, [s]: Date.now() },
        })),

      addKey: () => set((state) => ({ keys: state.keys + 1 })),

      setMirageClicked: () => set({ mirageClicked: true }),

      setMuted: (v) => set({ isMuted: v }),

      toggleSubtitles: () =>
        set((state) => ({ subtitlesEnabled: !state.subtitlesEnabled })),

      reset: () =>
        set({
          stage: 0,
          keys: 0,
          mirageClicked: false,
          startTime: null,
          stageTimestamps: {},
        }),
    }),
    {
      name: 'oasis-game',
      merge: (persisted, current) => {
        const p = persisted as GameState
        if (p.startTime && Date.now() - p.startTime < SESSION_TTL) {
          return { ...current, ...p }
        }
        return current
      },
    }
  )
)
