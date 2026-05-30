import { motion, AnimatePresence } from 'framer-motion'
import { useCasinoStore, CASINO_PRICE } from '../../store/useCasinoStore'

function fmt(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

export function BuyCasinoModal() {
  const showBuyCasinoModal  = useCasinoStore((s) => s.showBuyCasinoModal)
  const toggleBuyCasinoModal = useCasinoStore((s) => s.toggleBuyCasinoModal)
  const cash                 = useCasinoStore((s) => s.cash)
  const casinoOwned          = useCasinoStore((s) => s.casinoOwned)
  const buyCasino            = useCasinoStore((s) => s.buyCasino)

  const canAfford = cash >= CASINO_PRICE

  const handleBuy = () => {
    const ok = buyCasino()
    if (ok) toggleBuyCasinoModal()
  }

  return (
    <AnimatePresence>
      {showBuyCasinoModal && !casinoOwned && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(5,2,0,0.92)', backdropFilter: 'blur(8px)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={toggleBuyCasinoModal}
        >
          <motion.div
            className="relative rounded-2xl p-6 w-full max-w-xs text-center"
            style={{
              background: 'linear-gradient(160deg,#1C0A04,#2C1208)',
              border: '2px solid rgba(184,134,11,0.8)',
              boxShadow: '0 0 60px rgba(184,134,11,0.3)',
              fontFamily: '"Courier New", monospace',
            }}
            initial={{ scale: 0.85, y: 20 }} animate={{ scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
              style={{ background: 'linear-gradient(90deg,#B8860B,#FFD700,#B8860B)' }} />

            <button onClick={toggleBuyCasinoModal}
              className="absolute top-3 right-3 text-xs opacity-40 hover:opacity-80"
              style={{ color: '#FFD700' }}>✕</button>

            <div className="text-4xl mb-3">🏛</div>
            <h2 className="text-sm font-black uppercase tracking-widest mb-1" style={{ color: '#FFD700' }}>
              Comprar el Casino
            </h2>
            <p className="text-[10px] opacity-60 mb-4" style={{ color: '#FFF5DC' }}>
              El encargado está dispuesto a vender el casino. Una vez que sea tuyo, podés mejorarlo.
            </p>

            <div className="rounded-xl p-3 mb-4"
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(184,134,11,0.3)' }}>
              <div className="text-[10px] uppercase tracking-widest opacity-50 mb-1" style={{ color: '#FFD700' }}>Precio</div>
              <div className="text-xl font-black" style={{ color: '#FFD700' }}>{fmt(CASINO_PRICE)}</div>
              <div className="text-[10px] opacity-40 mt-1" style={{ color: '#FFF5DC' }}>
                Tu efectivo: {fmt(cash)}
              </div>
              {!canAfford && (
                <div className="text-[10px] mt-2" style={{ color: '#F87171' }}>
                  Te faltan {fmt(CASINO_PRICE - cash)} — seguí jugando para ganar más.
                </div>
              )}
            </div>

            <motion.button
              onClick={handleBuy}
              disabled={!canAfford}
              className="w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm disabled:opacity-40"
              style={{
                background: canAfford
                  ? 'linear-gradient(135deg,#B8860B 0%,#FFD700 50%,#B8860B 100%)'
                  : 'rgba(100,50,0,0.3)',
                color: '#1C0A04',
                boxShadow: canAfford ? '0 4px 20px rgba(255,215,0,0.4)' : 'none',
              }}
              whileHover={canAfford ? { scale: 1.03 } : {}}
              whileTap={canAfford ? { scale: 0.97 } : {}}
            >
              💼 {canAfford ? 'Comprar ahora' : 'Fondos insuficientes'}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
