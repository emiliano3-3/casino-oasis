import { useState, useRef } from 'react'
import { useCasinoStore } from '../../store/useCasinoStore'

// Bar items (item 9)
const BAR_ITEMS = [
  { emoji: '☕', name: 'Café',        price: 5  },
  { emoji: '🍺', name: 'Cerveza',     price: 8  },
  { emoji: '🍷', name: 'Copa',        price: 12 },
  { emoji: '🍾', name: 'Botella',     price: 25 },
  { emoji: '🍔', name: 'Hamburguesa', price: 12 },
  { emoji: '🌭', name: 'Pancho',      price: 8  },
  { emoji: '🥐', name: 'Medialuna',   price: 4  },
  { emoji: '🍩', name: 'Dona',        price: 3  },
]

export function BarMenu() {
  const showBarMenu       = useCasinoStore((s) => s.showBarMenu)
  const cash              = useCasinoStore((s) => s.cash)
  const spendCash         = useCasinoStore((s) => s.spendCash)
  const setPlayerFoodEmoji = useCasinoStore((s) => s.setPlayerFoodEmoji)

  const [flash, setFlash] = useState<number | null>(null)
  const [noMoney, setNoMoney] = useState<number | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  if (!showBarMenu) return null

  const buy = (idx: number) => {
    const item = BAR_ITEMS[idx]
    if (cash < item.price) {
      setNoMoney(idx)
      setTimeout(() => setNoMoney(null), 600)
      return
    }
    spendCash(item.price)
    setFlash(idx)
    setTimeout(() => setFlash(null), 500)

    // Show food emoji above player for 3 seconds
    setPlayerFoodEmoji(item.emoji)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setPlayerFoodEmoji(null), 3000)
  }

  return (
    <div
      className="fixed z-40"
      style={{
        bottom: 80,
        right: 12,
        width: 200,
        background: 'rgba(10,5,2,0.92)',
        border: '1px solid rgba(184,134,11,0.7)',
        borderRadius: 14,
        padding: '10px 8px',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.7)',
        fontFamily: '"Courier New", monospace',
        userSelect: 'none',
      }}
    >
      {/* Header */}
      <div style={{
        textAlign: 'center',
        color: '#B8860B',
        fontWeight: 'bold',
        fontSize: 11,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        marginBottom: 8,
        borderBottom: '1px solid rgba(184,134,11,0.3)',
        paddingBottom: 6,
      }}>
        🍸 Barra del Casino
      </div>

      {/* Menu items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {BAR_ITEMS.map((item, i) => {
          const canAfford = cash >= item.price
          const isFlash   = flash === i
          const isNoMoney = noMoney === i
          return (
            <button
              key={i}
              onClick={() => buy(i)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: isFlash
                  ? 'rgba(74,222,128,0.2)'
                  : isNoMoney
                  ? 'rgba(220,38,38,0.15)'
                  : 'rgba(255,255,255,0.04)',
                border: `1px solid ${isFlash ? 'rgba(74,222,128,0.8)' : isNoMoney ? 'rgba(220,38,38,0.6)' : 'rgba(184,134,11,0.25)'}`,
                borderRadius: 8,
                padding: '5px 8px',
                cursor: canAfford ? 'pointer' : 'not-allowed',
                transition: 'all 0.15s',
                opacity: canAfford ? 1 : 0.5,
              }}
            >
              <span style={{ fontSize: 14 }}>{item.emoji}</span>
              <span style={{ color: '#FFF5DC', fontSize: 10, flex: 1, textAlign: 'left', marginLeft: 6 }}>
                {item.name}
              </span>
              <span style={{
                color: canAfford ? '#4ADE80' : '#9CA3AF',
                fontSize: 10,
                fontWeight: 'bold',
              }}>
                ${item.price}
              </span>
            </button>
          )
        })}
      </div>

      {/* Hint */}
      <div style={{
        textAlign: 'center',
        color: 'rgba(255,245,220,0.3)',
        fontSize: 8,
        marginTop: 7,
        letterSpacing: '0.06em',
      }}>
        Alejate para cerrar
      </div>
    </div>
  )
}
