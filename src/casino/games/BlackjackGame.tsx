import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCasinoStore } from '../../store/useCasinoStore'
import type { CasinoTable } from '../../store/useCasinoStore'

// ─── Types ────────────────────────────────────────────────────────────────────

type Suit = '♠' | '♥' | '♦' | '♣'
type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'
interface Card { rank: Rank; suit: Suit; hidden: boolean }

const SUITS: Suit[] = ['♠', '♥', '♦', '♣']
const RANKS: Rank[] = ['A','2','3','4','5','6','7','8','9','10','J','Q','K']

function buildDeck(): Card[] {
  return SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit, hidden: false })))
}
function shuffle(d: Card[]): Card[] {
  const deck = [...d]
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

function handValue(cards: Card[]): number {
  let total = 0; let aces = 0
  for (const c of cards.filter((c) => !c.hidden)) {
    if (c.rank === 'A') { total += 11; aces++ }
    else if (['J','Q','K'].includes(c.rank)) total += 10
    else total += parseInt(c.rank)
  }
  while (total > 21 && aces > 0) { total -= 10; aces-- }
  return total
}

// ─── UI helpers ───────────────────────────────────────────────────────────────

function CardUI({ card }: { card: Card }) {
  const isRed = card.suit === '♥' || card.suit === '♦'
  return (
    <motion.div
      className="w-9 h-12 rounded flex flex-col items-center justify-center text-xs font-black select-none"
      style={{
        background: card.hidden ? '#1C0A04' : '#FFF5DC',
        border: '1.5px solid rgba(184,134,11,0.6)',
        color: card.hidden ? '#B8860B' : isRed ? '#DC2626' : '#1F2937',
        boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
      }}
      initial={{ rotateY: 90, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {card.hidden ? (
        <span style={{ fontSize: 16 }}>🂠</span>
      ) : (
        <>
          <span style={{ fontSize: 10, lineHeight: 1 }}>{card.rank}</span>
          <span style={{ fontSize: 12, lineHeight: 1 }}>{card.suit}</span>
        </>
      )}
    </motion.div>
  )
}

type Phase = 'idle' | 'playing' | 'dealer' | 'result'
type Outcome = 'win' | 'lose' | 'push' | 'blackjack'

const BET_OPTIONS = [10, 50, 100, 500, 1000]

interface BlackjackGameProps {
  table: CasinoTable
  onClose: () => void
}

export function BlackjackGame({ table, onClose }: BlackjackGameProps) {
  const chips      = useCasinoStore((s) => s.chips)
  const cash       = useCasinoStore((s) => s.cash)
  const spendCash  = useCasinoStore((s) => s.spendCash)
  const addChips   = useCasinoStore((s) => s.addChips)
  const spendChips = useCasinoStore((s) => s.spendChips)

  const [bet, setBet]           = useState(50)
  const [phase, setPhase]       = useState<Phase>('idle')
  const [deck, setDeck]         = useState<Card[]>([])
  const [playerCards, setPlayer]= useState<Card[]>([])
  const [dealerCards, setDealer]= useState<Card[]>([])
  const [outcome, setOutcome]   = useState<Outcome | null>(null)

  const chipCost = Math.ceil(bet / 10)
  const lvlMult  = 1 + (table.level - 1) * 0.5

  const buyChips = () => { if (spendCash(bet)) addChips(chipCost) }

  const deal = useCallback(() => {
    if (!spendChips(chipCost)) return
    const d = shuffle(buildDeck())
    const player = [d[0], d[2]]
    const dealer = [d[1], { ...d[3], hidden: true }]
    setDeck(d.slice(4))
    setPlayer(player)
    setDealer(dealer)
    setOutcome(null)
    setPhase('playing')

    if (handValue(player) === 21) {
      const payout = Math.round(chipCost * 2.5 * lvlMult)
      addChips(payout)
      setOutcome('blackjack')
      setPhase('result')
    }
  }, [chipCost, spendChips, addChips, lvlMult])

  const hit = useCallback(() => {
    if (phase !== 'playing') return
    const newCard = deck[0]
    const newDeck = deck.slice(1)
    const newHand = [...playerCards, newCard]
    setDeck(newDeck)
    setPlayer(newHand)
    if (handValue(newHand) > 21) {
      setPhase('result')
      setOutcome('lose')
    }
  }, [phase, deck, playerCards])

  const stand = useCallback(() => {
    if (phase !== 'playing') return
    setPhase('dealer')

    let currentDealer = dealerCards.map((c) => ({ ...c, hidden: false }))
    let currentDeck   = [...deck]

    // Dealer draws to 17
    while (handValue(currentDealer) < 17) {
      currentDealer = [...currentDealer, { ...currentDeck[0], hidden: false }]
      currentDeck   = currentDeck.slice(1)
    }

    setDealer(currentDealer)
    setDeck(currentDeck)

    const pv = handValue(playerCards)
    const dv = handValue(currentDealer)

    let result: Outcome
    if (dv > 21 || pv > dv)      result = 'win'
    else if (pv === dv)           result = 'push'
    else                          result = 'lose'

    setOutcome(result)
    setPhase('result')

    if (result === 'win')  addChips(Math.round(chipCost * 2 * lvlMult))
    if (result === 'push') addChips(chipCost)
  }, [phase, dealerCards, deck, playerCards, chipCost, addChips, lvlMult])

  const playerVal = handValue(playerCards)
  const dealerVal = handValue(dealerCards.filter((c) => !c.hidden))

  const outcomeData: Record<Outcome, { text: string; color: string }> = {
    win:       { text: '¡Ganaste! 🎉',        color: '#4ADE80' },
    lose:      { text: 'Perdiste 😔',          color: '#F87171' },
    push:      { text: '¡Empate! devuelto',    color: '#FBBF24' },
    blackjack: { text: '🃏 BLACKJACK! ×2.5',  color: '#4ADE80' },
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(5,2,0,0.92)', backdropFilter: 'blur(8px)' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative rounded-2xl p-4 w-full max-w-sm"
        style={{
          background: 'linear-gradient(160deg,#0A1A10,#0D2318)',
          border: '2px solid rgba(184,134,11,0.6)',
          boxShadow: '0 0 50px rgba(184,134,11,0.15)',
          fontFamily: '"Courier New", monospace',
        }}
        initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }}
      >
        <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
          style={{ background: 'linear-gradient(90deg,#B8860B,#FFD700,#B8860B)' }} />

        <button onClick={onClose}
          className="absolute top-3 right-3 text-xs opacity-40 hover:opacity-80"
          style={{ color: '#FFD700' }}>✕</button>

        <div className="text-center mb-3">
          <span className="text-[10px] uppercase tracking-widest opacity-50" style={{ color: '#FFD700' }}>
            🃏 Blackjack — Nivel {table.level}
          </span>
        </div>

        {/* Dealer hand */}
        <div className="mb-3">
          <div className="text-[10px] uppercase tracking-widest opacity-40 mb-1.5" style={{ color: '#FFF5DC' }}>
            Dealer {phase !== 'idle' && phase !== 'playing' ? `(${dealerVal})` : ''}
          </div>
          <div className="flex gap-1.5 min-h-[52px]">
            {dealerCards.map((c, i) => <CardUI key={i} card={c} />)}
          </div>
        </div>

        {/* Player hand */}
        <div className="mb-3">
          <div className="text-[10px] uppercase tracking-widest opacity-40 mb-1.5" style={{ color: '#FFF5DC' }}>
            Tú {playerCards.length > 0 ? `(${playerVal})` : ''}
            {playerVal > 21 && <span className="text-red-400 ml-1">¡Pasado!</span>}
          </div>
          <div className="flex gap-1.5 min-h-[52px]">
            {playerCards.map((c, i) => <CardUI key={i} card={c} />)}
          </div>
        </div>

        {/* Outcome */}
        <AnimatePresence>
          {outcome && phase === 'result' && (
            <motion.div
              initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="text-center text-sm font-bold py-2 rounded-lg mb-3"
              style={{
                background: `${outcomeData[outcome].color}18`,
                color: outcomeData[outcome].color,
                border: `1px solid ${outcomeData[outcome].color}44`,
              }}>
              {outcomeData[outcome].text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wallet row */}
        <div className="flex gap-2 mb-3">
          <div className="flex-1 rounded-lg p-2 text-center text-xs"
            style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(167,139,250,0.2)' }}>
            <div className="opacity-40 text-[9px]">Fichas</div>
            <div className="font-bold" style={{ color: '#A78BFA' }}>{chips}</div>
          </div>
          <button onClick={buyChips} disabled={cash < bet}
            className="flex-1 rounded-lg p-2 text-[10px] font-bold uppercase disabled:opacity-30"
            style={{ background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)', color: '#A78BFA' }}>
            +{chipCost} fch (${bet})
          </button>
        </div>

        {/* Bet selector */}
        <div className="flex gap-1 mb-3 flex-wrap">
          {BET_OPTIONS.map((b) => (
            <button key={b} onClick={() => setBet(b)} disabled={phase === 'playing'}
              className="text-[10px] px-2 py-1 rounded transition-all disabled:opacity-40"
              style={{
                background: bet === b ? 'rgba(184,134,11,0.4)' : 'rgba(0,0,0,0.4)',
                border: `1px solid ${bet === b ? '#FFD700' : 'rgba(184,134,11,0.2)'}`,
                color: bet === b ? '#FFD700' : '#B8860B',
                fontWeight: bet === b ? 700 : 400,
              }}>
              ${b}
            </button>
          ))}
        </div>

        {/* Actions */}
        {(phase === 'idle' || phase === 'result') && (
          <motion.button onClick={deal} disabled={chips < chipCost}
            className="w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm disabled:opacity-40"
            style={{
              background: chips >= chipCost
                ? 'linear-gradient(135deg,#B8860B,#FFD700,#B8860B)'
                : 'rgba(100,60,0,0.3)',
              color: '#1C0A04',
            }}
            whileHover={chips >= chipCost ? { scale: 1.02 } : {}}
            whileTap={chips >= chipCost ? { scale: 0.98 } : {}}>
            🃏 REPARTIR — {chipCost} fichas
          </motion.button>
        )}

        {phase === 'playing' && (
          <div className="flex gap-2">
            <motion.button onClick={hit}
              className="flex-1 py-2.5 rounded-xl font-bold uppercase tracking-wider text-sm"
              style={{ background: 'rgba(220,38,38,0.3)', border: '1px solid rgba(220,38,38,0.6)', color: '#F87171' }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              Pedir carta
            </motion.button>
            <motion.button onClick={stand}
              className="flex-1 py-2.5 rounded-xl font-bold uppercase tracking-wider text-sm"
              style={{ background: 'rgba(22,163,74,0.3)', border: '1px solid rgba(22,163,74,0.6)', color: '#4ADE80' }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              Plantarse
            </motion.button>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
