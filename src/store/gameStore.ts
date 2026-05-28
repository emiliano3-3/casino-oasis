import { create } from 'zustand'
import type { RewardSession } from '../utils/rewards'
import { getMutePref, getSubtitlesPref } from '../utils/storage'

export type GameStage = 0 | 1 | 2 | 3 | 4

interface GameState {
  stage: GameStage
  rewardSession: RewardSession | null
  discoveredTreasures: number[]  // [1, 2, 3] as discovered
  mirageClicked: boolean
  stormFailures: number
  startTime: number | null
  stageTimestamps: Partial<Record<GameStage, number>>
  isMuted: boolean
  subtitlesEnabled: boolean
  chatPayloadReady: boolean

  // Actions
  setStage: (s: GameStage) => void
  setRewardSession: (s: RewardSession) => void
  discoverTreasure: (id: 1 | 2 | 3) => void
  setMirageClicked: () => void
  incrementStormFailures: () => void
  startGame: () => void
  setMuted: (v: boolean) => void
  setSubtitles: (v: boolean) => void
  setChatPayloadReady: () => void
  reset: () => void
}

export const useGameStore = create<GameState>()((set) => ({
  stage: 0,
  rewardSession: null,
  discoveredTreasures: [],
  mirageClicked: false,
  stormFailures: 0,
  startTime: null,
  stageTimestamps: {},
  isMuted: getMutePref(),
  subtitlesEnabled: getSubtitlesPref(),
  chatPayloadReady: false,

  setStage: (s) =>
    set((state) => ({
      stage: s,
      stageTimestamps: { ...state.stageTimestamps, [s]: Date.now() },
    })),

  setRewardSession: (s) => set({ rewardSession: s }),

  discoverTreasure: (id) =>
    set((state) => ({
      discoveredTreasures: [...state.discoveredTreasures, id],
    })),

  setMirageClicked: () => set({ mirageClicked: true }),

  incrementStormFailures: () =>
    set((state) => ({ stormFailures: state.stormFailures + 1 })),

  startGame: () => set({ startTime: Date.now() }),

  setMuted: (v) => set({ isMuted: v }),

  setSubtitles: (v) => set({ subtitlesEnabled: v }),

  setChatPayloadReady: () => set({ chatPayloadReady: true }),

  reset: () =>
    set({
      stage: 0,
      rewardSession: null,
      discoveredTreasures: [],
      mirageClicked: false,
      stormFailures: 0,
      startTime: null,
      stageTimestamps: {},
      chatPayloadReady: false,
    }),
}))

// Derived selectors
export const selectElapsed = (state: GameState) =>
  state.startTime ? Math.floor((Date.now() - state.startTime) / 1000) : 0

export const selectTotalBonus = (state: GameState): number => {
  if (!state.rewardSession) return 0
  return state.discoveredTreasures.reduce((sum, id) => {
    const t = state.rewardSession!.treasures.find((t) => t.treasureId === id)
    return sum + (t?.percentage ?? 0)
  }, 0)
}
