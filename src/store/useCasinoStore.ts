import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { cashEvents } from '../casino/events/cashEvents'

// ─── Types ────────────────────────────────────────────────────────────────────

export type ActiveGame = 'slots' | 'roulette' | 'poker' | 'blackjack' | null

export interface EditorHoverInfo {
  label: string
  position: [number, number, number]
}

export type SlotMachineLevel = 1 | 2 | 3
export type TableLevel = 1 | 2 | 3
export type DecorLevel = 0 | 1 | 2 | 3

export interface SlotMachineState {
  id: string
  level: SlotMachineLevel
  position: [number, number, number]
}

export interface CasinoTable {
  id: string
  type: 'roulette' | 'poker' | 'blackjack'
  level: TableLevel
  position: [number, number, number]
}

export interface NPCStaff {
  id: string
  role: 'dealer' | 'croupier' | 'security' | 'bartender'
  position: [number, number, number]
}

export interface UpgradeDefinition {
  id: string
  label: string
  description: string
  cost: number
  type: 'slot_machine' | 'table_upgrade' | 'decor' | 'npc' | 'zone'
  targetId?: string
}

// ─── Upgrade catalog ──────────────────────────────────────────────────────────

export const UPGRADES: UpgradeDefinition[] = [
  { id: 'slot_add_1', label: 'Slot #3', description: 'Agregar 3ra máquina slot', cost: 2000, type: 'slot_machine' },
  { id: 'slot_add_2', label: 'Slot #4', description: 'Agregar 4ta máquina slot', cost: 4000, type: 'slot_machine' },
  { id: 'slot_add_3', label: 'Slot #5', description: 'Agregar 5ta máquina slot', cost: 8000, type: 'slot_machine' },
  { id: 'slot_add_4', label: 'Slot #6-10', description: 'Pack de 5 slots premium', cost: 30000, type: 'slot_machine' },
  { id: 'table_roulette_2', label: 'Ruleta de Lujo', description: 'Ruleta dorada, pagos x2', cost: 15000, type: 'table_upgrade', targetId: 'roulette' },
  { id: 'table_poker_2', label: 'Mesa VIP Poker', description: 'Mesa VIP, pot máximo x3', cost: 20000, type: 'table_upgrade', targetId: 'poker' },
  { id: 'decor_1', label: 'Alfombra Granate', description: 'Moqueta clásica Vegas', cost: 500, type: 'decor' },
  { id: 'decor_2', label: 'Iluminación Dorada', description: 'Candelabros y luces cálidas', cost: 2500, type: 'decor' },
  { id: 'decor_3', label: 'Barra de Tragos', description: 'Bar completo con bartender', cost: 10000, type: 'decor' },
  { id: 'npc_dealer', label: 'Dealer', description: 'Dealer profesional en poker', cost: 5000, type: 'npc' },
  { id: 'npc_croupier', label: 'Crupier', description: 'Crupier experto en ruleta', cost: 5000, type: 'npc' },
  { id: 'npc_security', label: 'Seguridad', description: 'Guardia de seguridad', cost: 3000, type: 'npc' },
]

// Ticket/chip → ARS conversion rates
export const TICKET_RATE = 1
export const CHIP_RATE = 10
export const DEBIT_DAILY_LIMIT = 500_000
export const CASINO_PRICE = 100_000

// ─── Store interface ──────────────────────────────────────────────────────────

interface CasinoState {
  // Player identity
  playerId: string | null
  playerName: string
  playerPhone: string
  sessionId: string | null

  // Money
  cash: number
  debit: number
  debitUsedToday: number
  debitLastReset: string
  tickets: number
  chips: number

  // Active game
  activeGame: ActiveGame
  activeMachineId: string | null
  cameraTarget: [number, number, number] | null

  // Tycoon
  casinoOwned: boolean
  slotMachines: SlotMachineState[]
  tables: CasinoTable[]
  decorLevel: DecorLevel
  staff: NPCStaff[]
  purchasedUpgrades: string[]

  // Dirty spots (ítem 8) — IDs of spots that have trash/mess after NPC visit
  dirtySpots: string[]
  barTrash: string[]    // IDs of dropped items at bar

  // UI
  onboardingComplete: boolean
  showLeaderboard: boolean
  showExchange: boolean
  showUpgradeShop: boolean
  showBuyCasinoModal: boolean
  showBarMenu: boolean
  playerFoodEmoji: string | null

  // Camera
  cameraZoom: number

  // Editor mode (dev tool — not persisted)
  editorMode: boolean
  editorHoverInfo: EditorHoverInfo | null

  // Computed
  totalPatrimony: number

  // Actions — identity
  setPlayerIdentity: (name: string, phone: string) => void
  setPlayerId: (id: string) => void
  setSessionId: (id: string) => void

  // Actions — money
  addCash: (amount: number) => void
  spendCash: (amount: number) => boolean
  addDebit: (amount: number) => void
  spendDebit: (amount: number) => boolean
  addTickets: (amount: number) => void
  spendTickets: (amount: number) => boolean
  addChips: (amount: number) => void
  spendChips: (amount: number) => boolean
  exchangeTicketsToCash: () => number
  exchangeChipsToCash: () => number

  // Actions — game
  setActiveGame: (game: ActiveGame) => void
  setActiveMachineId: (id: string | null) => void
  setCameraTarget: (pos: [number, number, number] | null) => void

  // Actions — tycoon
  purchaseUpgrade: (upgradeId: string) => boolean
  buyCasino: () => boolean

  // Actions — cleanliness
  markSpotDirty: (spotId: string) => void
  cleanSpot: (spotId: string) => void
  addBarTrash: (itemId: string) => void
  collectBarTrash: (itemId: string) => void

  // Actions — UI
  completeOnboarding: () => void
  toggleLeaderboard: () => void
  toggleExchange: () => void
  toggleUpgradeShop: () => void
  toggleBuyCasinoModal: () => void
  setShowBarMenu: (v: boolean) => void
  setPlayerFoodEmoji: (emoji: string | null) => void
  setEditorMode: (v: boolean) => void
  setEditorHoverInfo: (info: EditorHoverInfo | null) => void

  // Actions — camera
  setCameraZoom: (zoom: number) => void

  // Internal
  _recalcPatrimony: () => void
}

// ─── Initial layout (v2 — reorganized) ───────────────────────────────────────

export const INITIAL_SLOTS: SlotMachineState[] = [
  { id: 'slot-1', level: 1, position: [-7, 0, -1] },
  { id: 'slot-2', level: 1, position: [-5, 0, -1] },
]

export const INITIAL_TABLES: CasinoTable[] = [
  { id: 'roulette-1',  type: 'roulette',  level: 1, position: [5, 0, 0] },
  { id: 'poker-1',     type: 'poker',     level: 1, position: [5, 0, -5] },
  { id: 'blackjack-1', type: 'blackjack', level: 1, position: [3, 0, -9] },
]

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function calcPatrimony(cash: number, debit: number, tickets: number, chips: number) {
  return Math.round(cash + debit + tickets * TICKET_RATE + chips * CHIP_RATE)
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useCasinoStore = create<CasinoState>()(
  persist(
    (set, get) => ({
      // Identity
      playerId: null,
      playerName: '',
      playerPhone: '',
      sessionId: null,

      // Money — starts with $10, onboarding adds $1000
      cash: 10,
      debit: 0,
      debitUsedToday: 0,
      debitLastReset: todayStr(),
      tickets: 0,
      chips: 0,

      // Game
      activeGame: null,
      activeMachineId: null,
      cameraTarget: null,

      // Tycoon
      casinoOwned: false,
      slotMachines: INITIAL_SLOTS,
      tables: INITIAL_TABLES,
      decorLevel: 0,
      staff: [],
      purchasedUpgrades: [],

      // Cleanliness
      dirtySpots: [],
      barTrash: [],

      // UI
      onboardingComplete: false,
      showLeaderboard: false,
      showExchange: false,
      showUpgradeShop: false,
      showBuyCasinoModal: false,
      showBarMenu: false,
      playerFoodEmoji: null,

      // Camera
      cameraZoom: 0.65,

      // Editor mode
      editorMode: false,
      editorHoverInfo: null,

      // Computed
      totalPatrimony: calcPatrimony(10, 0, 0, 0),

      // ── Identity ────────────────────────────────────────────────────────────

      setPlayerIdentity: (name, phone) => set({ playerName: name, playerPhone: phone }),
      setPlayerId: (id) => set({ playerId: id }),
      setSessionId: (id) => set({ sessionId: id }),

      // ── Money ───────────────────────────────────────────────────────────────

      addCash: (amount) => {
        if (amount > 0) cashEvents.emit(amount)
        set((s) => ({ cash: s.cash + amount }))
        get()._recalcPatrimony()
      },

      spendCash: (amount) => {
        const { cash } = get()
        if (cash < amount) return false
        set((s) => ({ cash: s.cash - amount }))
        get()._recalcPatrimony()
        return true
      },

      addDebit: (amount) => {
        set((s) => ({ debit: s.debit + amount }))
        get()._recalcPatrimony()
      },

      spendDebit: (amount) => {
        const { debit, debitUsedToday, debitLastReset } = get()
        const today = todayStr()
        const usedToday = debitLastReset === today ? debitUsedToday : 0
        if (usedToday + amount > DEBIT_DAILY_LIMIT) return false
        if (debit < amount) return false
        set((s) => ({
          debit: s.debit - amount,
          debitUsedToday: usedToday + amount,
          debitLastReset: today,
        }))
        get()._recalcPatrimony()
        return true
      },

      addTickets: (amount) => {
        set((s) => ({ tickets: s.tickets + amount }))
        get()._recalcPatrimony()
      },

      spendTickets: (amount) => {
        const { tickets } = get()
        if (tickets < amount) return false
        set((s) => ({ tickets: s.tickets - amount }))
        get()._recalcPatrimony()
        return true
      },

      addChips: (amount) => {
        set((s) => ({ chips: s.chips + amount }))
        get()._recalcPatrimony()
      },

      spendChips: (amount) => {
        const { chips } = get()
        if (chips < amount) return false
        set((s) => ({ chips: s.chips - amount }))
        get()._recalcPatrimony()
        return true
      },

      exchangeTicketsToCash: () => {
        const { tickets } = get()
        if (tickets <= 0) return 0
        const cashGained = tickets * TICKET_RATE
        set({ tickets: 0 })
        get().addCash(cashGained)
        return cashGained
      },

      exchangeChipsToCash: () => {
        const { chips } = get()
        if (chips <= 0) return 0
        const cashGained = chips * CHIP_RATE
        set({ chips: 0 })
        get().addCash(cashGained)
        return cashGained
      },

      // ── Game ────────────────────────────────────────────────────────────────

      setActiveGame: (game) => set({ activeGame: game }),
      setActiveMachineId: (id) => set({ activeMachineId: id }),
      setCameraTarget: (pos) => set({ cameraTarget: pos }),

      // ── Tycoon ──────────────────────────────────────────────────────────────

      buyCasino: () => {
        const ok = get().spendCash(CASINO_PRICE)
        if (ok) set({ casinoOwned: true })
        return ok
      },

      purchaseUpgrade: (upgradeId) => {
        const { casinoOwned, purchasedUpgrades, slotMachines, decorLevel, staff, tables } = get()
        if (!casinoOwned) return false
        if (purchasedUpgrades.includes(upgradeId)) return false

        const upgrade = UPGRADES.find((u) => u.id === upgradeId)
        if (!upgrade) return false

        const ok = get().spendCash(upgrade.cost)
        if (!ok) return false

        const newPurchased = [...purchasedUpgrades, upgradeId]

        if (upgrade.type === 'slot_machine') {
          const xPos = -7 + slotMachines.length * 2
          const newSlot: SlotMachineState = {
            id: `slot-${slotMachines.length + 1}`,
            level: 1,
            position: [xPos, 0, -1],
          }
          set({ purchasedUpgrades: newPurchased, slotMachines: [...slotMachines, newSlot] })
        } else if (upgrade.type === 'table_upgrade' && upgrade.targetId) {
          const updatedTables = tables.map((t) =>
            t.type === upgrade.targetId ? { ...t, level: Math.min(t.level + 1, 3) as TableLevel } : t
          )
          set({ purchasedUpgrades: newPurchased, tables: updatedTables })
        } else if (upgrade.type === 'decor') {
          const newDecor = Math.min(decorLevel + 1, 3) as DecorLevel
          set({ purchasedUpgrades: newPurchased, decorLevel: newDecor })
        } else if (upgrade.type === 'npc') {
          const roleMap: Record<string, NPCStaff['role']> = {
            npc_dealer: 'dealer',
            npc_croupier: 'croupier',
            npc_security: 'security',
          }
          const npcPositions: Record<string, [number, number, number]> = {
            npc_dealer: [4, 0, -5],
            npc_croupier: [4, 0, 0],
            npc_security: [-11, 0, 8],
          }
          const newNPC: NPCStaff = {
            id: upgradeId,
            role: roleMap[upgradeId] ?? 'dealer',
            position: npcPositions[upgradeId] ?? [0, 0, 0],
          }
          set({ purchasedUpgrades: newPurchased, staff: [...staff, newNPC] })
        } else {
          set({ purchasedUpgrades: newPurchased })
        }

        return true
      },

      // ── Cleanliness ─────────────────────────────────────────────────────────

      markSpotDirty: (spotId) => set((s) => ({
        dirtySpots: s.dirtySpots.includes(spotId) ? s.dirtySpots : [...s.dirtySpots, spotId],
      })),

      cleanSpot: (spotId) => {
        set((s) => ({ dirtySpots: s.dirtySpots.filter((id) => id !== spotId) }))
        get().addCash(50)  // reward for cleaning
      },

      addBarTrash: (itemId) => set((s) => ({
        barTrash: s.barTrash.includes(itemId) ? s.barTrash : [...s.barTrash, itemId],
      })),

      collectBarTrash: (itemId) => {
        set((s) => ({ barTrash: s.barTrash.filter((id) => id !== itemId) }))
        get().addCash(20)  // reward per trash item collected
      },

      // ── UI ──────────────────────────────────────────────────────────────────

      completeOnboarding: () => {
        set({ onboardingComplete: true })
        get().addCash(1000)
      },

      toggleLeaderboard: () => set((s) => ({ showLeaderboard: !s.showLeaderboard })),
      toggleExchange: () => set((s) => ({ showExchange: !s.showExchange })),
      toggleUpgradeShop: () => set((s) => ({ showUpgradeShop: !s.showUpgradeShop })),
      toggleBuyCasinoModal: () => set((s) => ({ showBuyCasinoModal: !s.showBuyCasinoModal })),
      setShowBarMenu: (v) => set({ showBarMenu: v }),
      setPlayerFoodEmoji: (emoji) => set({ playerFoodEmoji: emoji }),
      setEditorMode: (v) => set({ editorMode: v }),
      setEditorHoverInfo: (info) => set({ editorHoverInfo: info }),

      // ── Camera ──────────────────────────────────────────────────────────────

      setCameraZoom: (zoom) => set({ cameraZoom: Math.max(0.3, Math.min(2.0, zoom)) }),

      // ── Internal ─────────────────────────────────────────────────────────────

      _recalcPatrimony: () => {
        const { cash, debit, tickets, chips } = get()
        set({ totalPatrimony: calcPatrimony(cash, debit, tickets, chips) })
      },
    }),
    {
      name: 'casino-oasis-v2',
      partialize: (s) => ({
        playerId: s.playerId,
        playerName: s.playerName,
        playerPhone: s.playerPhone,
        sessionId: s.sessionId,
        cash: s.cash,
        debit: s.debit,
        debitUsedToday: s.debitUsedToday,
        debitLastReset: s.debitLastReset,
        tickets: s.tickets,
        chips: s.chips,
        casinoOwned: s.casinoOwned,
        slotMachines: s.slotMachines,
        tables: s.tables,
        decorLevel: s.decorLevel,
        staff: s.staff,
        purchasedUpgrades: s.purchasedUpgrades,
        onboardingComplete: s.onboardingComplete,
        totalPatrimony: s.totalPatrimony,
      }),
    }
  )
)

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectDebitAvailableToday = (s: CasinoState) => {
  const today = todayStr()
  const used = s.debitLastReset === today ? s.debitUsedToday : 0
  return Math.max(0, DEBIT_DAILY_LIMIT - used)
}

export const selectCanAfford = (cost: number) => (s: CasinoState) => s.cash >= cost
