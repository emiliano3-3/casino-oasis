import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCasinoStore } from '../../store/useCasinoStore'
import type { CasinoTable } from '../../store/useCasinoStore'

// ─── Roulette data ────────────────────────────────────────────────────────────

const RED_NUMBERS   = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
const BLACK_NUMBERS = new Set([2,4,6,8,10,11,13,15,17,20,22,24,26,28,29,31,33,35])

type BetType = 'straight' | 'red' | 'black' | 'odd' | 'even' | '1-18' | '19-36' | '1st12' | '2nd12' | '3rd12'

interface BetDefinition {
  id: BetType
  label: string
  payout: number
  color?: string
}

const OUTSIDE_BETS: BetDefinition[] = [
  { id: 'red',   label: '🔴 Rojo',   payout: 1,  color: '#DC2626' },
  { id: 'black', label: '⚫ Negro',  payout: 1,  color: '#1F2937' },
  { id: 'odd',   label: 'Impar',     payout: 1 },
  { id: 'even',  label: 'Par',       payout: 1 },
  { id: '1-18',  label: '1–18',      payout: 1 },
  { id: '19-36', label: '19–36',     payout: 1 },
  { id: '1st12', label: '1ª Doc.',   payout: 2 },
  { id: '2nd12', label: '2ª Doc.',   payout: 2 },
  { id: '3rd12', label: '3ª Doc.',   payout: 2 },
]

function evaluateBet(type: BetType, number: number, bet: number, tableLevel: number): number {
  const lvlMult = 1 + (tableLevel - 1) * 0.5
  const payout = (mult: number) => Math.round(bet * mult * lvlMult)

  if (number === 0) return 0 // house wins on 0 for outside bets

  switch (type) {
    case 'red':   return RED_NUMBERS.has(number)   ? payout(2) : 0
    case 'black': return BLACK_NUMBERS.has(number) ? payout(2) : 0
    case 'odd':   return number % 2 === 1          ? payout(2) : 0
    case 'even':  return number % 2 === 0          ? payout(2) : 0
    case '1-18':  return number >= 1 && number <= 18  ? payout(2) : 0
    case '19-36': return number >= 19 && number <= 36 ? payout(2) : 0
    case '1st12': return number >= 1  && number <= 12 ? payout(3) : 0
    case '2nd12': return number >= 13 && number <= 24 ? payout(3) : 0
    case '3rd12': return number >= 25 && number <= 36 ? payout(3) : 0
    case 'straight': return 0 // handled separately
    default: return 0
  }
}

// ─── Spinning wheel visual ────────────────────────────────────────────────────

function SpinningWheel({ spinning, result }: { spinning: boolean; result: number | null }) {
  return (
    <motion.div
      className="w-28 h-28 rounded-full flex items-center justify-center text-3xl font-black mx-auto mb-3"
      style={{
        background: 'conic-gradient(#DC2626 0% 49%, #1F2937 49% 98%, #16A34A 98% 100%)',
        border: '4px solid #B8860B',
        boxShadow: '0 0 20px rgba(184,134,11,0.4)',
      }}
      animate={spinning ? { rotate: 360 * 6 } : { rotate: 0 }}
      transition={spinning
        ? { duration: 2.5, ease: [0.1, 0.4, 0.7, 1.0] }
        : { duration: 0 }
      }
    >
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center text-2xl font-black"
        style={{
          background: '#0A0402',
          border: '3px solid #B8860B',
          color: result === null ? '#B8860B' : result === 0 ? '#16A34A' : RED_NUMBERS.has(result) ? '#F87171' : '#E5E7EB',
          textShadow: '0 0 8px currentColor',
        }}
      >
        {result === null ? '?' : result}
      </div>
    </motion.div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

interface RouletteGameProps {
  table: CasinoTable
  onClose: () => void
}

const BET_OPTIONS = [10, 50, 100, 500, 1000]

export function RouletteGame({ table, onClose }: RouletteGameProps) {
  const chips     = useCasinoStore((s) => s.chips)
  const cash      = useCasinoStore((s) => s.cash)
  const spendCash = useCasinoStore((s) => s.spendCash)
  const addChips  = useCasinoStore((s) => s.addChips)
  const spendChips = useCasinoStore((s) => s.spendChips)

  const [bet, setBet]           = useState(50)
  const [activeBet, setActiveBet] = useState<BetType>('red')
  const [straightNum, setStraightNum] = useState(7)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult]     = useState<number | null>(null)
  const [outcome, setOutcome]   = useState<{ payout: number; won: boolean } | null>(null)
  const spinRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Convert cash to chips
  const buyChips = () => {
    if (!spendCash(bet)) return
    addChips(Math.floor(bet / 10))
  }

  const handleSpin = useCallback(() => {
    if (spinning) return
    const chipCost = Math.ceil(bet / 10)
    if (!spendChips(chipCost)) return

    setSpinning(true)
    setOutcome(null)

    spinRef.current = setTimeout(() => {
      const number = Math.floor(Math.random() * 37) // 0-36
      let payout = 0

      if (activeBet === 'straight') {
        payout = number === straightNum ? Math.round(bet * 35 * (1 + (table.level - 1) * 0.5)) : 0
      } else {
        payout = evaluateBet(activeBet, number, bet, table.level)
      }

      setResult(number)
      setSpinning(false)
      setOutcome({ payout, won: payout > 0 })
      if (payout > 0) {
        addChips(Math.floor(payout / 10))
      }
    }, 2800)
  }, [spinning, bet, activeBet, straightNum, spendChips, addChips, table.level])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(5,2,0,0.92)', backdropFilter: 'blur(8px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative rounded-2xl p-4 w-full max-w-sm overflow-y-auto"
        style={{
          background: 'linear-gradient(160deg,#0A1A0A,#0D230D)',
          border: '2px solid rgba(22,163,74,0.7)',
          boxShadow: '0 0 50px rgba(22,163,74,0.2)',
          fontFamily: '"Courier New", monospace',
          maxHeight: '90vh',
        }}
        initial={{ scale: 0.85, y: 30 }}
        animate={{ scale: 1, y: 0 }}
      >
        <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
          style={{ background: 'linear-gradient(90deg,#16A34A,#4ADE80,#16A34A)' }} />

        <button onClick={onClose}
          className="absolute top-3 right-3 text-xs opacity-40 hover:opacity-80"
          style={{ color: '#4ADE80' }}>✕</button>

        <div className="text-center mb-1">
          <span className="text-[10px] uppercase tracking-widest opacity-50" style={{ color: '#4ADE80' }}>
            🎡 Ruleta — Nivel {table.level}
          </span>
        </div>

        {/* Wheel */}
        <SpinningWheel spinning={spinning} result={result} />

        {/* Outcome */}
        <AnimatePresence>
          {outcome && !spinning && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center text-sm font-bold py-2 px-3 rounded-lg mb-3"
              style={{
                background: outcome.won ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)',
                color: outcome.won ? '#4ADE80' : '#F87171',
                border: `1px solid ${outcome.won ? 'rgba(74,222,128,0.4)' : 'rgba(248,113,113,0.4)'}`,
              }}
            >
              {outcome.won ? `¡Ganaste ${Math.floor(outcome.payout / 10)} fichas!` : 'La banca gana...'}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wallet + buy chips */}
        <div className="flex gap-2 mb-3 text-xs">
          <div className="flex-1 p-2 rounded-lg text-center"
            style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(74,222,128,0.2)' }}>
            <div className="opacity-50">Fichas</div>
            <div className="font-bold" style={{ color: '#A78BFA' }}>{chips}</div>
          </div>
          <button onClick={buyChips} disabled={cash < bet}
            className="flex-1 p-2 rounded-lg text-xs font-bold uppercase tracking-wider disabled:opacity-30"
            style={{ background: 'rgba(167,139,250,0.2)', border: '1px solid rgba(167,139,250,0.4)', color: '#A78BFA' }}>
            Comprar {Math.floor(bet / 10)} fch
          </button>
        </div>

        {/* Bet amount */}
        <div className="mb-3">
          <div className="text-[10px] uppercase tracking-widest opacity-40 mb-1" style={{ color: '#FFF5DC' }}>
            Apuesta (fichas usadas: {Math.ceil(bet / 10)})
          </div>
          <div className="flex gap-1 flex-wrap">
            {BET_OPTIONS.map((b) => (
              <button key={b} onClick={() => setBet(b)}
                className="text-xs px-2 py-1 rounded transition-all"
                style={{
                  background: bet === b ? 'rgba(22,163,74,0.5)' : 'rgba(22,163,74,0.1)',
                  border: `1px solid ${bet === b ? '#4ADE80' : 'rgba(22,163,74,0.3)'}`,
                  color: bet === b ? '#4ADE80' : '#16A34A',
                  fontWeight: bet === b ? 700 : 400,
                }}>
                ${b}
              </button>
            ))}
          </div>
        </div>

        {/* Outside bets */}
        <div className="mb-3">
          <div className="text-[10px] uppercase tracking-widest opacity-40 mb-2" style={{ color: '#FFF5DC' }}>
            Tipo de apuesta
          </div>
          <div className="grid grid-cols-3 gap-1">
            {OUTSIDE_BETS.map((b) => (
              <button key={b.id} onClick={() => setActiveBet(b.id)}
                className="py-1 px-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all"
                style={{
                  background: activeBet === b.id ? (b.color ?? 'rgba(22,163,74,0.5)') : 'rgba(0,0,0,0.4)',
                  border: `1px solid ${activeBet === b.id ? '#4ADE80' : 'rgba(22,163,74,0.2)'}`,
                  color: activeBet === b.id ? '#FFF' : '#4ADE80',
                }}>
                {b.label}
                <span className="block opacity-50 font-normal">×{b.payout + 1}</span>
              </button>
            ))}
            {/* Straight bet */}
            <button onClick={() => setActiveBet('straight')}
              className="py-1 px-1 rounded text-[10px] font-bold col-span-3 uppercase tracking-wider transition-all"
              style={{
                background: activeBet === 'straight' ? 'rgba(184,134,11,0.5)' : 'rgba(0,0,0,0.4)',
                border: `1px solid ${activeBet === 'straight' ? '#FFD700' : 'rgba(184,134,11,0.2)'}`,
                color: activeBet === 'straight' ? '#FFD700' : '#B8860B',
              }}>
              Número exacto (×35) — Número: {straightNum}
            </button>
          </div>
          {activeBet === 'straight' && (
            <input
              type="range" min={0} max={36} value={straightNum}
              onChange={(e) => setStraightNum(Number(e.target.value))}
              className="w-full mt-2 accent-yellow-500"
            />
          )}
        </div>

        {/* Spin */}
        <motion.button
          onClick={handleSpin}
          disabled={spinning || chips < Math.ceil(bet / 10)}
          className="w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm disabled:opacity-40"
          style={{
            background: spinning || chips < Math.ceil(bet / 10)
              ? 'rgba(30,60,30,0.4)'
              : 'linear-gradient(135deg,#166534 0%,#4ADE80 50%,#166534 100%)',
            color: '#0A1A0A',
            boxShadow: '0 4px 20px rgba(74,222,128,0.3)',
          }}
          whileHover={!spinning ? { scale: 1.02 } : {}}
          whileTap={!spinning ? { scale: 0.98 } : {}}
        >
          {spinning ? '⏳ Girando...' : `🎡 GIRAR — ${Math.ceil(bet / 10)} fichas`}
        </motion.button>
      </motion.div>
    </motion.div>
  )
}
