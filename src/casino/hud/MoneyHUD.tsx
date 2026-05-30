import { useEffect, useState } from 'react'
import { useCasinoStore } from '../../store/useCasinoStore'
import { cashEvents } from '../events/cashEvents'

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `$${(n / 1_000).toFixed(1)}k`
  return `$${Math.round(n)}`
}

// ─── Single floating +$X label (item 6) ──────────────────────────────────────

interface Floater { id: number; amount: number }

function CashFloater({ amount, onDone }: { amount: number; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2200)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div style={{
      position: 'absolute',
      left: '50%',
      bottom: '110%',
      transform: 'translateX(-50%)',
      fontFamily: '"Courier New", monospace',
      fontSize: 15,
      fontWeight: 'bold',
      color: '#4ADE80',
      textShadow: '0 0 8px rgba(74,222,128,0.8), 0 1px 3px rgba(0,0,0,0.9)',
      animation: 'cashFloat 2.2s ease-out forwards',
      pointerEvents: 'none',
      whiteSpace: 'nowrap',
    }}>
      +{fmt(amount)}
    </div>
  )
}

// ─── Coin burst — 6 coins fly out in 6 directions (item 6) ───────────────────

const COIN_DIRS = [
  { x: 0,   y: -46 },
  { x: 40,  y: -23 },
  { x: 40,  y:  23 },
  { x: 0,   y:  46 },
  { x: -40, y:  23 },
  { x: -40, y: -23 },
]

function CoinBurst({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1100)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <>
      {COIN_DIRS.map((_dir, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: '110%',
            fontSize: 13,
            pointerEvents: 'none',
            transform: 'translate(-50%, 0)',
            animation: `coinBurst${i} 1.1s ease-out forwards`,
          }}
        >
          🪙
        </div>
      ))}
    </>
  )
}

// ─── MoneyHUD ─────────────────────────────────────────────────────────────────

interface BurstEntry { id: number }

export function MoneyHUD() {
  const cash          = useCasinoStore((s) => s.cash)
  const tickets       = useCasinoStore((s) => s.tickets)
  const chips         = useCasinoStore((s) => s.chips)
  const activeGame    = useCasinoStore((s) => s.activeGame)
  const showExchange  = useCasinoStore((s) => s.showExchange)
  const cameraZoom    = useCasinoStore((s) => s.cameraZoom)
  const setCameraZoom = useCasinoStore((s) => s.setCameraZoom)
  const toggleExchange  = useCasinoStore((s) => s.toggleExchange)
  const toggleShop      = useCasinoStore((s) => s.toggleUpgradeShop)
  const toggleLb        = useCasinoStore((s) => s.toggleLeaderboard)
  const editorMode      = useCasinoStore((s) => s.editorMode)
  const setEditorMode   = useCasinoStore((s) => s.setEditorMode)

  const [floaters, setFloaters] = useState<Floater[]>([])
  const [bursts,   setBursts]   = useState<BurstEntry[]>([])

  useEffect(() => {
    return cashEvents.onEarn((amount) => {
      const id = Date.now() + Math.random()
      setFloaters((prev) => [...prev, { id, amount }])
      // Show coin burst for meaningful amounts
      if (amount >= 10) {
        setBursts((prev) => [...prev, { id }])
      }
    })
  }, [])

  const removeFloater = (id: number) => setFloaters((prev) => prev.filter((f) => f.id !== id))
  const removeBurst   = (id: number) => setBursts((prev) => prev.filter((b) => b.id !== id))

  const showChips = chips > 0 && (showExchange || activeGame === 'poker' || activeGame === 'roulette' || activeGame === 'blackjack')

  const btnBase: React.CSSProperties = {
    background: 'rgba(10,5,2,0.8)',
    border: '1px solid rgba(184,134,11,0.45)',
    color: '#FFD700',
    backdropFilter: 'blur(6px)',
    fontFamily: '"Courier New", monospace',
    cursor: 'pointer',
  }

  return (
    <div className="fixed top-3 left-3 z-40 flex flex-col gap-2" style={{ userSelect: 'none' }}>
      {/* Money pill with floaters and coin bursts */}
      <div style={{ position: 'relative' }}>
        {floaters.map((f) => (
          <CashFloater key={f.id} amount={f.amount} onDone={() => removeFloater(f.id)} />
        ))}
        {bursts.map((b) => (
          <CoinBurst key={b.id} onDone={() => removeBurst(b.id)} />
        ))}
        <div
          className="flex items-center gap-3 px-3 py-2 rounded-xl"
          style={{
            background: 'rgba(10,5,2,0.85)',
            border: '1px solid rgba(184,134,11,0.6)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.6)',
            fontFamily: '"Courier New", monospace',
          }}
        >
          <span className="text-sm font-bold" style={{ color: '#4ADE80' }}>
            💰 {fmt(cash)}
          </span>
          {tickets > 0 && (
            <>
              <span style={{ color: 'rgba(184,134,11,0.5)' }}>·</span>
              <span className="text-sm font-bold" style={{ color: '#FBBF24' }}>🎟 {tickets}</span>
            </>
          )}
          {showChips && (
            <>
              <span style={{ color: 'rgba(184,134,11,0.5)' }}>·</span>
              <span className="text-sm font-bold" style={{ color: '#A78BFA' }}>🎰 {chips}</span>
            </>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-1.5 flex-wrap">
        {([
          { icon: '🔄', label: 'Canje',   fn: toggleExchange },
          { icon: '🏗',  label: 'Mejoras', fn: toggleShop },
          { icon: '🏆',  label: 'Ranking', fn: toggleLb },
        ] as const).map(({ icon, label, fn }) => (
          <button
            key={label}
            onClick={fn}
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all active:scale-95"
            style={btnBase}
          >
            {icon} {label}
          </button>
        ))}
        <button
          onClick={() => setEditorMode(!editorMode)}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all active:scale-95"
          style={{
            ...btnBase,
            border: editorMode
              ? '1px solid rgba(74,222,128,0.8)'
              : '1px solid rgba(184,134,11,0.45)',
            color: editorMode ? '#4ADE80' : '#FFD700',
            background: editorMode ? 'rgba(74,222,128,0.1)' : 'rgba(10,5,2,0.8)',
          }}
          title="Modo editor (E)"
        >
          🛠 Editor
        </button>
      </div>

      {/* Zoom controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => setCameraZoom(cameraZoom - 0.1)}
          className="w-7 h-7 rounded-lg text-sm font-bold flex items-center justify-center active:scale-95"
          style={btnBase}
          title="Alejar"
        >−</button>
        <div
          className="px-2 py-1 rounded-lg text-[10px] font-bold"
          style={{ ...btnBase, cursor: 'default', minWidth: 38, textAlign: 'center' }}
        >
          🔍 {Math.round((1 / cameraZoom) * 10) / 10}×
        </div>
        <button
          onClick={() => setCameraZoom(cameraZoom + 0.1)}
          className="w-7 h-7 rounded-lg text-sm font-bold flex items-center justify-center active:scale-95"
          style={btnBase}
          title="Acercar"
        >+</button>
      </div>
    </div>
  )
}
