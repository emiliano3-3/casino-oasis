import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCasinoStore, TICKET_RATE, CHIP_RATE } from '../../store/useCasinoStore'

function formatARS(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

export function ExchangeModal() {
  const showExchange        = useCasinoStore((s) => s.showExchange)
  const toggleExchange      = useCasinoStore((s) => s.toggleExchange)
  const tickets             = useCasinoStore((s) => s.tickets)
  const chips               = useCasinoStore((s) => s.chips)
  const exchangeTicketsToCash = useCasinoStore((s) => s.exchangeTicketsToCash)
  const exchangeChipsToCash   = useCasinoStore((s) => s.exchangeChipsToCash)

  const [lastExchange, setLastExchange] = useState<string | null>(null)

  const handleTickets = () => {
    const gained = exchangeTicketsToCash()
    if (gained > 0) setLastExchange(`+${formatARS(gained)} por ${tickets} tickets`)
  }

  const handleChips = () => {
    const gained = exchangeChipsToCash()
    if (gained > 0) setLastExchange(`+${formatARS(gained)} por ${chips} fichas`)
  }

  return (
    <AnimatePresence>
      {showExchange && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(5,2,0,0.85)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={toggleExchange}
        >
          <motion.div
            className="relative rounded-2xl p-5 w-full max-w-xs"
            style={{
              background: 'linear-gradient(160deg,#1C0A04,#2C1208)',
              border: '2px solid rgba(184,134,11,0.7)',
              boxShadow: '0 0 40px rgba(184,134,11,0.2)',
              fontFamily: '"Courier New", monospace',
            }}
            initial={{ scale: 0.85, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
              style={{ background: 'linear-gradient(90deg,#B8860B,#FFD700,#B8860B)' }} />

            <button onClick={toggleExchange}
              className="absolute top-3 right-3 text-xs opacity-40 hover:opacity-80"
              style={{ color: '#FFD700' }}>✕</button>

            <h2 className="text-sm font-bold mb-4 uppercase tracking-widest text-center"
              style={{ color: '#FFD700' }}>
              🎟 Caja de Canje
            </h2>

            {/* Tickets */}
            <div className="rounded-xl p-3 mb-3"
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(251,191,36,0.3)' }}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs" style={{ color: '#FBBF24' }}>🎟 Tickets</span>
                <span className="text-sm font-bold" style={{ color: '#FBBF24' }}>{tickets} tkt</span>
              </div>
              <div className="text-[10px] opacity-50 mb-2" style={{ color: '#FFF5DC' }}>
                Tasa: 1 ticket = {formatARS(TICKET_RATE)}
              </div>
              <div className="text-xs font-bold mb-2" style={{ color: '#4ADE80' }}>
                → {formatARS(tickets * TICKET_RATE)} en efectivo
              </div>
              <motion.button
                onClick={handleTickets}
                disabled={tickets <= 0}
                className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest disabled:opacity-30 transition-all"
                style={{
                  background: tickets > 0
                    ? 'linear-gradient(135deg,#92400E,#FBBF24)'
                    : 'rgba(100,60,0,0.3)',
                  color: '#1C0A04',
                }}
                whileHover={tickets > 0 ? { scale: 1.02 } : {}}
                whileTap={tickets > 0 ? { scale: 0.98 } : {}}
              >
                Canjear tickets
              </motion.button>
            </div>

            {/* Chips */}
            <div className="rounded-xl p-3 mb-3"
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(167,139,250,0.3)' }}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs" style={{ color: '#A78BFA' }}>🪙 Fichas</span>
                <span className="text-sm font-bold" style={{ color: '#A78BFA' }}>{chips} fch</span>
              </div>
              <div className="text-[10px] opacity-50 mb-2" style={{ color: '#FFF5DC' }}>
                Tasa: 1 ficha = {formatARS(CHIP_RATE)}
              </div>
              <div className="text-xs font-bold mb-2" style={{ color: '#4ADE80' }}>
                → {formatARS(chips * CHIP_RATE)} en efectivo
              </div>
              <motion.button
                onClick={handleChips}
                disabled={chips <= 0}
                className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-widest disabled:opacity-30 transition-all"
                style={{
                  background: chips > 0
                    ? 'linear-gradient(135deg,#4C1D95,#A78BFA)'
                    : 'rgba(60,30,100,0.3)',
                  color: '#EDE9FE',
                }}
                whileHover={chips > 0 ? { scale: 1.02 } : {}}
                whileTap={chips > 0 ? { scale: 0.98 } : {}}
              >
                Canjear fichas
              </motion.button>
            </div>

            {/* Feedback */}
            <AnimatePresence>
              {lastExchange && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-sm font-bold py-2 rounded-lg"
                  style={{ color: '#4ADE80', background: 'rgba(74,222,128,0.1)' }}
                >
                  {lastExchange} 💵
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
