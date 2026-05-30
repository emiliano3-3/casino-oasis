import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCasinoStore } from '../../store/useCasinoStore'

export function OnboardingModal() {
  const onboardingComplete = useCasinoStore((s) => s.onboardingComplete)
  const completeOnboarding = useCasinoStore((s) => s.completeOnboarding)
  const [grabbed, setGrabbed] = useState(false)

  if (onboardingComplete) return null

  const handleGrab = () => {
    setGrabbed(true)
    setTimeout(() => {
      completeOnboarding()
    }, 1200)
  }

  return (
    <AnimatePresence>
      {!onboardingComplete && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(5,2,0,0.85)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative rounded-2xl p-6 max-w-sm w-full text-center"
            style={{
              background: 'linear-gradient(160deg, #1C0A04 0%, #2C1208 100%)',
              border: '2px solid rgba(184,134,11,0.7)',
              boxShadow: '0 0 40px rgba(184,134,11,0.25), 0 8px 32px rgba(0,0,0,0.8)',
              fontFamily: '"Courier New", monospace',
            }}
            initial={{ scale: 0.85, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            {/* Decorative top bar */}
            <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
              style={{ background: 'linear-gradient(90deg, #B8860B, #FFD700, #B8860B)' }} />

            {/* Signo de $$ animado */}
            <motion.div
              className="text-5xl mb-3"
              animate={grabbed ? { scale: [1, 1.4, 0], opacity: [1, 1, 0] } : { y: [0, -6, 0] }}
              transition={grabbed
                ? { duration: 0.6 }
                : { repeat: Infinity, duration: 1.6, ease: 'easeInOut' }
              }
            >
              💵
            </motion.div>

            <h2
              className="text-lg font-bold mb-1 tracking-wide"
              style={{ color: '#FFD700', textShadow: '0 0 12px rgba(255,215,0,0.5)' }}
            >
              ¡Encontraste algo!
            </h2>

            <p className="text-sm opacity-70 mb-1" style={{ color: '#FFF5DC' }}>
              En la vereda de entrada al Casino OASIS…
            </p>
            <p className="text-sm mb-4 leading-relaxed" style={{ color: '#FFF5DC' }}>
              Un fajo de billetes tirado en el piso. Nadie alrededor. Tu saldo inicial era{' '}
              <span style={{ color: '#4ADE80', fontWeight: 700 }}>$10 ARS</span>.
            </p>

            {/* Monto destacado */}
            <motion.div
              className="rounded-xl p-3 mb-5"
              style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.4)' }}
              animate={grabbed ? { scale: 1.1 } : {}}
            >
              <span className="text-3xl font-black" style={{ color: '#4ADE80', letterSpacing: '-1px' }}>
                + $1.000 ARS
              </span>
              <div className="text-[10px] opacity-50 mt-1 uppercase tracking-widest">efectivo encontrado</div>
            </motion.div>

            {!grabbed ? (
              <motion.button
                onClick={handleGrab}
                className="w-full py-3 rounded-xl text-sm font-bold uppercase tracking-widest transition-all"
                style={{
                  background: 'linear-gradient(135deg, #B8860B 0%, #FFD700 50%, #B8860B 100%)',
                  color: '#1C0A04',
                  boxShadow: '0 4px 20px rgba(255,215,0,0.4)',
                }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                💰 Agarrar el dinero
              </motion.button>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm font-bold"
                style={{ color: '#4ADE80' }}
              >
                ¡Sumado a tu billetera! 🎉
              </motion.div>
            )}

            <p className="text-[10px] mt-4 opacity-30 uppercase tracking-wider" style={{ color: '#FFF5DC' }}>
              Casino OASIS — Buena suerte
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
