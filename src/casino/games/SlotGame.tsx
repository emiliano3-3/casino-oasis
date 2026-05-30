import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCasinoStore } from '../../store/useCasinoStore'
import type { SlotMachineState } from '../../store/useCasinoStore'

// ─── Slot symbols ────────────────────────────────────────────────────────────

const SYMBOLS = ['🍒', '🍋', '🍊', '⭐', '💎', '7️⃣', '🔔', '🍇'] as const
type Symbol = typeof SYMBOLS[number]

const PAYOUTS: Record<Symbol, number> = {
  '🍒': 2,
  '🍋': 3,
  '🍊': 4,
  '⭐': 6,
  '🔔': 8,
  '🍇': 10,
  '💎': 20,
  '7️⃣': 50,
}

const WEIGHTS: Record<Symbol, number> = {
  '🍒': 30,
  '🍋': 25,
  '🍊': 20,
  '⭐': 12,
  '🔔': 7,
  '🍇': 4,
  '💎': 1.5,
  '7️⃣': 0.5,
}

function weightedRandom(): Symbol {
  const total = Object.values(WEIGHTS).reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (const [sym, w] of Object.entries(WEIGHTS)) {
    r -= w
    if (r <= 0) return sym as Symbol
  }
  return '🍒'
}

function spinReels(): [Symbol, Symbol, Symbol] {
  return [weightedRandom(), weightedRandom(), weightedRandom()]
}

function evaluate(reels: [Symbol, Symbol, Symbol], bet: number, machineLevel: number): number {
  const multiplier = machineLevel // level 1→1x, 2→2x, 3→3x
  if (reels[0] === reels[1] && reels[1] === reels[2]) {
    return Math.round(bet * PAYOUTS[reels[0]] * multiplier)
  }
  if (reels[0] === reels[1] || reels[1] === reels[2]) {
    return Math.round(bet * 1.5 * multiplier)
  }
  if (reels.some((s) => s === '7️⃣')) {
    return Math.round(bet * 0.5)
  }
  return 0
}

// ─── Reel component ───────────────────────────────────────────────────────────

interface ReelProps {
  symbol: Symbol
  spinning: boolean
  delay: number
}

function Reel({ symbol, spinning, delay }: ReelProps) {
  return (
    <motion.div
      className="w-16 h-16 flex items-center justify-center rounded-lg text-3xl select-none"
      style={{
        background: 'rgba(20,8,2,0.9)',
        border: '2px solid rgba(184,134,11,0.4)',
        fontSize: 32,
      }}
      animate={spinning
        ? { y: [0, -8, 8, -8, 0], opacity: [1, 0.4, 0.4, 0.4, 1] }
        : { y: 0, opacity: 1 }
      }
      transition={spinning
        ? { duration: 0.25, repeat: Infinity, delay }
        : { duration: 0.3, delay }
      }
    >
      {spinning ? '🎰' : symbol}
    </motion.div>
  )
}

// ─── Main SlotGame component ──────────────────────────────────────────────────

interface SlotGameProps {
  machine: SlotMachineState
  onClose: () => void
}

const BET_OPTIONS = [10, 50, 100, 500, 1000]

export function SlotGame({ machine, onClose }: SlotGameProps) {
  const cash       = useCasinoStore((s) => s.cash)
  const spendCash  = useCasinoStore((s) => s.spendCash)
  const addTickets = useCasinoStore((s) => s.addTickets)

  const [reels, setReels] = useState<[Symbol, Symbol, Symbol]>(['🍒', '🍋', '🍊'])
  const [spinning, setSpinning] = useState(false)
  const [bet, setBet]   = useState(50)
  const [lastResult, setLastResult] = useState<{ payout: number; won: boolean } | null>(null)
  const spinTimeoutRef  = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSpin = useCallback(() => {
    if (spinning) return
    if (!spendCash(bet)) return

    setSpinning(true)
    setLastResult(null)

    spinTimeoutRef.current = setTimeout(() => {
      const newReels = spinReels()
      const payout   = evaluate(newReels, bet, machine.level)
      setReels(newReels)
      setSpinning(false)
      setLastResult({ payout, won: payout > 0 })
      if (payout > 0) {
        addTickets(payout)
      }
    }, 1200)
  }, [spinning, bet, spendCash, addTickets, machine.level])

  const threeInRow = !spinning && lastResult?.won && reels[0] === reels[1] && reels[1] === reels[2]

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(5,2,0,0.9)', backdropFilter: 'blur(8px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative rounded-2xl p-5 w-full max-w-xs text-center"
        style={{
          background: 'linear-gradient(160deg, #1C0A04, #2C1208)',
          border: '2px solid rgba(184,134,11,0.7)',
          boxShadow: '0 0 50px rgba(255,165,0,0.2)',
          fontFamily: '"Courier New", monospace',
        }}
        initial={{ scale: 0.8, y: 30 }}
        animate={{ scale: 1, y: 0 }}
      >
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
          style={{ background: 'linear-gradient(90deg,#B8860B,#FFD700,#B8860B)' }} />

        <button onClick={onClose}
          className="absolute top-3 right-3 text-xs opacity-40 hover:opacity-80 transition-opacity"
          style={{ color: '#FFD700' }}>✕</button>

        <div className="mb-1">
          <span className="text-[10px] uppercase tracking-widest opacity-50" style={{ color: '#FFD700' }}>
            🎰 Máquina #{machine.id.split('-')[1]} — Nivel {machine.level}
          </span>
        </div>

        {/* Machine body */}
        <div
          className="rounded-xl p-4 mb-3"
          style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(184,134,11,0.2)' }}
        >
          {/* Reels */}
          <div className="flex gap-2 justify-center mb-3">
            {reels.map((sym, i) => (
              <Reel key={i} symbol={sym} spinning={spinning} delay={i * 0.08} />
            ))}
          </div>

          {/* Result */}
          <AnimatePresence>
            {lastResult && !spinning && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-sm font-bold py-1 px-3 rounded-lg"
                style={{
                  background: lastResult.won ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)',
                  color: lastResult.won ? '#4ADE80' : '#F87171',
                  border: `1px solid ${lastResult.won ? 'rgba(74,222,128,0.4)' : 'rgba(248,113,113,0.4)'}`,
                }}
              >
                {lastResult.won
                  ? `¡Ganaste ${lastResult.payout} tickets!${threeInRow ? ' 🎉🎉🎉' : ''}`
                  : 'Sin suerte... ¡otra vez!'
                }
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bet selector */}
        <div className="mb-3">
          <div className="text-[10px] uppercase tracking-widest opacity-40 mb-2" style={{ color: '#FFF5DC' }}>
            Apuesta (cash)
          </div>
          <div className="flex gap-1 justify-center flex-wrap">
            {BET_OPTIONS.map((b) => (
              <button
                key={b}
                onClick={() => setBet(b)}
                className="text-xs px-2 py-1 rounded transition-all"
                style={{
                  background: bet === b ? 'rgba(184,134,11,0.5)' : 'rgba(184,134,11,0.1)',
                  border: `1px solid ${bet === b ? '#FFD700' : 'rgba(184,134,11,0.3)'}`,
                  color: bet === b ? '#FFD700' : '#B8860B',
                  fontWeight: bet === b ? 700 : 400,
                }}
              >
                ${b}
              </button>
            ))}
          </div>
        </div>

        {/* Spin button */}
        <motion.button
          onClick={handleSpin}
          disabled={spinning || cash < bet}
          className="w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm disabled:opacity-40 transition-all"
          style={{
            background: spinning || cash < bet
              ? 'rgba(100,50,0,0.4)'
              : 'linear-gradient(135deg,#B8860B 0%,#FFD700 50%,#B8860B 100%)',
            color: '#1C0A04',
            boxShadow: spinning || cash < bet ? 'none' : '0 4px 20px rgba(255,215,0,0.4)',
          }}
          whileHover={!spinning && cash >= bet ? { scale: 1.03 } : {}}
          whileTap={!spinning && cash >= bet ? { scale: 0.97 } : {}}
        >
          {spinning ? '⏳ Girando...' : `🎰 GIRAR — $${bet}`}
        </motion.button>

        {/* Payout table */}
        <div className="mt-3 text-[9px] opacity-30 text-left" style={{ color: '#FFF5DC' }}>
          <div className="mb-1 font-bold uppercase tracking-widest">Pagos (tickets):</div>
          <div className="grid grid-cols-2 gap-x-3">
            {Object.entries(PAYOUTS).map(([sym, mult]) => (
              <div key={sym}>{sym}{sym}{sym} → ×{mult}</div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
