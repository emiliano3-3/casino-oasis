import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCasinoStore } from '../../store/useCasinoStore'
import type { CasinoTable } from '../../store/useCasinoStore'

// ─── Card types ───────────────────────────────────────────────────────────────

type Suit = '♠' | '♥' | '♦' | '♣'
type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'

interface Card { rank: Rank; suit: Suit }

const SUITS: Suit[] = ['♠', '♥', '♦', '♣']
const RANKS: Rank[] = ['A','2','3','4','5','6','7','8','9','10','J','Q','K']

function buildDeck(): Card[] {
  return SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })))
}

function shuffle(deck: Card[]): Card[] {
  const d = [...deck]
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]]
  }
  return d
}

// ─── Hand evaluator (simplified 5-card draw poker) ───────────────────────────

function rankValue(rank: Rank): number {
  const order: Rank[] = ['2','3','4','5','6','7','8','9','10','J','Q','K','A']
  return order.indexOf(rank)
}

function evaluateHand(cards: Card[]): { name: string; score: number } {
  const ranks  = cards.map((c) => c.rank)
  const suits  = cards.map((c) => c.suit)
  const values = cards.map((c) => rankValue(c.rank)).sort((a, b) => b - a)

  const rankCounts = ranks.reduce<Record<string, number>>((acc, r) => {
    acc[r] = (acc[r] ?? 0) + 1; return acc
  }, {})
  const counts = Object.values(rankCounts).sort((a, b) => b - a)

  const flush    = suits.every((s) => s === suits[0])
  const straight = values.every((v, i) => i === 0 || values[i - 1] - v === 1)

  if (flush && straight && values[0] === 12) return { name: 'Escalera Real 👑', score: 800 }
  if (flush && straight)                      return { name: 'Escalera Color 🌈', score: 500 }
  if (counts[0] === 4)                         return { name: 'Póker 🎯', score: 250 }
  if (counts[0] === 3 && counts[1] === 2)      return { name: 'Full House 🏠', score: 150 }
  if (flush)                                   return { name: 'Color ♠', score: 100 }
  if (straight)                                return { name: 'Escalera 📈', score: 80 }
  if (counts[0] === 3)                         return { name: 'Trío 🎲', score: 40 }
  if (counts[0] === 2 && counts[1] === 2)      return { name: 'Doble Par ✌️', score: 20 }
  if (counts[0] === 2)                         return { name: 'Par 🃏', score: 10 }
  return { name: 'Carta Alta', score: 0 }
}

// ─── Card component ───────────────────────────────────────────────────────────

function CardUI({ card, hidden }: { card: Card; hidden?: boolean }) {
  const isRed = card.suit === '♥' || card.suit === '♦'
  return (
    <motion.div
      className="w-10 h-14 rounded-md flex flex-col items-center justify-center text-xs font-black select-none"
      style={{
        background: hidden ? '#1C0A04' : '#FFF5DC',
        border: '1.5px solid rgba(184,134,11,0.6)',
        color: hidden ? '#B8860B' : isRed ? '#DC2626' : '#1F2937',
        boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
      }}
      initial={{ rotateY: 90, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      {hidden ? (
        <span style={{ fontSize: 18 }}>🂠</span>
      ) : (
        <>
          <span style={{ fontSize: 11, lineHeight: 1 }}>{card.rank}</span>
          <span style={{ fontSize: 14, lineHeight: 1 }}>{card.suit}</span>
        </>
      )}
    </motion.div>
  )
}

// ─── Game states ─────────────────────────────────────────────────────────────

type GamePhase = 'idle' | 'deal' | 'discard' | 'result'

const BET_OPTIONS = [10, 50, 100, 500, 1000]
const DISCARD_LIMIT = 3

interface PokerGameProps {
  table: CasinoTable
  onClose: () => void
}

export function PokerGame({ table, onClose }: PokerGameProps) {
  const chips      = useCasinoStore((s) => s.chips)
  const cash       = useCasinoStore((s) => s.cash)
  const spendCash  = useCasinoStore((s) => s.spendCash)
  const addChips   = useCasinoStore((s) => s.addChips)
  const spendChips = useCasinoStore((s) => s.spendChips)

  const [bet, setBet]       = useState(50)
  const [phase, setPhase]   = useState<GamePhase>('idle')
  const [hand, setHand]     = useState<Card[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [result, setResult] = useState<{ name: string; payout: number } | null>(null)

  const chipCost = Math.ceil(bet / 10)

  const buyChips = () => { if (spendCash(bet)) addChips(chipCost) }

  const deal = useCallback(() => {
    if (!spendChips(chipCost)) return
    const deck = shuffle(buildDeck())
    setHand(deck.slice(0, 5))
    setSelected(new Set())
    setResult(null)
    setPhase('deal')
  }, [spendChips, chipCost])

  const toggleDiscard = (i: number) => {
    if (phase !== 'deal') return
    setSelected((prev) => {
      const s = new Set(prev)
      if (s.has(i)) s.delete(i); else if (s.size < DISCARD_LIMIT) s.add(i)
      return s
    })
  }

  const draw = useCallback(() => {
    if (phase !== 'deal') return
    const deck = shuffle(buildDeck())
    const newHand = hand.map((card, i) =>
      selected.has(i) ? deck[i] : card
    )
    const { name, score } = evaluateHand(newHand)
    const lvlMult = 1 + (table.level - 1) * 0.5
    const payout = score > 0 ? Math.round(chipCost * score * lvlMult / 10) : 0
    setHand(newHand)
    setPhase('result')
    setResult({ name, payout })
    if (payout > 0) addChips(payout)
  }, [phase, hand, selected, chipCost, addChips, table.level])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(5,2,0,0.92)', backdropFilter: 'blur(8px)' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative rounded-2xl p-5 w-full max-w-sm"
        style={{
          background: 'linear-gradient(160deg,#0D1B12,#0F2318)',
          border: '2px solid rgba(74,222,128,0.5)',
          boxShadow: '0 0 50px rgba(74,222,128,0.15)',
          fontFamily: '"Courier New", monospace',
        }}
        initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }}
      >
        <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
          style={{ background: 'linear-gradient(90deg,#166534,#4ADE80,#166534)' }} />

        <button onClick={onClose}
          className="absolute top-3 right-3 text-xs opacity-40 hover:opacity-80"
          style={{ color: '#4ADE80' }}>✕</button>

        <div className="text-center mb-3">
          <span className="text-[10px] uppercase tracking-widest opacity-50" style={{ color: '#4ADE80' }}>
            🃏 Poker — Nivel {table.level}
          </span>
        </div>

        {/* Hand */}
        <div className="flex gap-2 justify-center mb-3 min-h-[64px]">
          {hand.length === 0
            ? <div className="text-xs opacity-30 self-center" style={{ color: '#FFF5DC' }}>Repartí para empezar</div>
            : hand.map((card, i) => (
              <div key={i} onClick={() => toggleDiscard(i)}
                className="cursor-pointer transition-transform"
                style={{ transform: selected.has(i) ? 'translateY(-10px)' : 'translateY(0)' }}>
                <CardUI card={card} />
                {selected.has(i) && phase === 'deal' && (
                  <div className="text-center text-[8px] mt-0.5" style={{ color: '#F87171' }}>desc.</div>
                )}
              </div>
            ))
          }
        </div>

        {/* Result */}
        <AnimatePresence>
          {result && phase === 'result' && (
            <motion.div
              initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="text-center text-sm font-bold py-2 px-3 rounded-lg mb-3"
              style={{
                background: result.payout > 0 ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)',
                color: result.payout > 0 ? '#4ADE80' : '#F87171',
                border: `1px solid ${result.payout > 0 ? 'rgba(74,222,128,0.4)' : 'rgba(248,113,113,0.4)'}`,
              }}
            >
              {result.name}
              {result.payout > 0 && <span className="block text-xs">+{result.payout} fichas</span>}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Discard hint */}
        {phase === 'deal' && (
          <div className="text-center text-[10px] mb-2 opacity-40" style={{ color: '#FFF5DC' }}>
            Toca hasta {DISCARD_LIMIT} cartas para descartar
          </div>
        )}

        {/* Bet + chips */}
        <div className="flex gap-2 mb-3">
          <div className="flex-1 rounded-lg p-2 text-center text-xs"
            style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(167,139,250,0.2)' }}>
            <div className="opacity-40">Fichas</div>
            <div className="font-bold" style={{ color: '#A78BFA' }}>{chips}</div>
          </div>
          <div className="flex-1 text-xs">
            <div className="flex flex-wrap gap-1">
              {BET_OPTIONS.map((b) => (
                <button key={b} onClick={() => setBet(b)}
                  className="px-1.5 py-0.5 rounded text-[10px] transition-all"
                  style={{
                    background: bet === b ? 'rgba(74,222,128,0.3)' : 'rgba(0,0,0,0.4)',
                    border: `1px solid ${bet === b ? '#4ADE80' : 'rgba(74,222,128,0.2)'}`,
                    color: bet === b ? '#4ADE80' : '#166534',
                    fontWeight: bet === b ? 700 : 400,
                  }}>
                  ${b}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button onClick={buyChips} disabled={cash < bet}
          className="w-full py-1.5 rounded-lg text-xs font-bold uppercase mb-3 disabled:opacity-30 transition-all"
          style={{ background: 'rgba(167,139,250,0.2)', border: '1px solid rgba(167,139,250,0.4)', color: '#A78BFA' }}>
          Comprar {chipCost} fichas (${bet})
        </button>

        {/* Action buttons */}
        {phase === 'idle' || phase === 'result' ? (
          <motion.button onClick={deal} disabled={chips < chipCost}
            className="w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm disabled:opacity-40"
            style={{
              background: chips >= chipCost
                ? 'linear-gradient(135deg,#166534,#4ADE80,#166534)'
                : 'rgba(30,60,30,0.4)',
              color: '#0A1A0A',
            }}
            whileHover={chips >= chipCost ? { scale: 1.02 } : {}}
            whileTap={chips >= chipCost ? { scale: 0.98 } : {}}>
            🃏 REPARTIR — {chipCost} fichas
          </motion.button>
        ) : (
          <motion.button onClick={draw}
            className="w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm"
            style={{ background: 'linear-gradient(135deg,#166534,#4ADE80,#166534)', color: '#0A1A0A' }}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            🔄 ROBAR {selected.size > 0 ? `(${selected.size} descartes)` : '(sin descartes)'}
          </motion.button>
        )}

        {/* Payout table */}
        <div className="mt-3 text-[9px] opacity-25 grid grid-cols-2 gap-x-4" style={{ color: '#FFF5DC' }}>
          {[['Par','×1'],['Doble Par','×2'],['Trío','×4'],['Escalera','×8'],
            ['Color','×10'],['Full House','×15'],['Póker','×25'],['Escal. Real','×80']].map(([n, p]) => (
            <div key={n} className="flex justify-between"><span>{n}</span><span>{p}</span></div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}
