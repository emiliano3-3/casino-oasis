import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import type { RewardSession } from '../../utils/rewards'
import { TurnstileWidget } from '../../components/TurnstileWidget'

interface Props {
  rewardSession: RewardSession
  onClaim: () => void
}

const ORBIT_ICONS = ['🏺', '💎', '🔮']

function getTagline(total: number): { text: string; color: string } {
  if (total >= 35) return { text: '¡Un viajero afortunado!', color: '#FCD34D' }
  if (total >= 25) return { text: 'Un bono sólido para tu viaje', color: '#F3F4F6' }
  return { text: 'Tu aventura en Oasis te espera', color: '#F3F4F6' }
}

export function OasisFinalOverlay({ rewardSession, onClaim }: Props) {
  const [claimed, setClaimed] = useState(false)
  // Turnstile token — null means not yet verified
  const [turnstileToken, setTurnstileToken] = useState<string | null>(
    // Skip Turnstile in dev when no site key is configured
    import.meta.env.VITE_TURNSTILE_SITE_KEY ? null : 'dev-bypass'
  )
  const { totalPercentage, treasures } = rewardSession
  const tagline = getTagline(totalPercentage)

  const handleTurnstileSuccess = useCallback((token: string) => {
    setTurnstileToken(token)
  }, [])

  const handleClaim = useCallback(() => {
    if (claimed || !turnstileToken) return
    setClaimed(true)
    setTimeout(onClaim, 900)
  }, [claimed, turnstileToken, onClaim])

  const ctaReady = !!turnstileToken && !claimed

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6">
      {/* Gradient backdrop */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/50 to-black/70" />

      <motion.div
        className="relative z-10 flex flex-col items-center gap-4 text-center"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
      >
        {/* Orbiting treasure icons */}
        <div className="relative w-32 h-32 flex items-center justify-center mb-2">
          {ORBIT_ICONS.map((icon, i) => (
            <motion.div
              key={i}
              className="absolute text-2xl"
              animate={{ rotate: 360 }}
              transition={{ duration: 6 + i, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '0 0' }}
            >
              <motion.span
                style={{ display: 'block' }}
                animate={{
                  x: Math.cos((i / 3) * Math.PI * 2) * 48,
                  y: Math.sin((i / 3) * Math.PI * 2) * 48,
                }}
              >
                {icon}
              </motion.span>
            </motion.div>
          ))}
          <motion.div
            className="w-16 h-16 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(252,211,77,0.6), transparent)' }}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
        </div>

        <h2 className="font-display text-2xl text-yellow-100">
          Llegaste al Oasis.
        </h2>

        {/* Per-treasure breakdown */}
        <div className="flex gap-3 text-center">
          {treasures.map((t, i) => (
            <motion.div
              key={i}
              className="px-3 py-2 rounded-xl border border-yellow-500/30 bg-black/40"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.15 }}
            >
              <div className="text-lg">{ORBIT_ICONS[i]}</div>
              <div className="font-display text-xl font-bold text-yellow-300">+{t.percentage}%</div>
            </motion.div>
          ))}
        </div>

        {/* Total */}
        <motion.div
          className="flex flex-col items-center gap-1"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, type: 'spring' }}
        >
          <p className="font-ui text-xs text-white/50 uppercase tracking-widest">Tu bono total</p>
          <motion.p
            className="font-display text-6xl font-bold"
            style={{ color: tagline.color }}
            animate={{
              textShadow: [
                `0 0 20px ${tagline.color}60`,
                `0 0 40px ${tagline.color}aa`,
                `0 0 20px ${tagline.color}60`,
              ],
            }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            {totalPercentage}%
          </motion.p>
          <p className="font-ui text-sm" style={{ color: tagline.color }}>
            {tagline.text}
          </p>
        </motion.div>

        {/* Invisible Turnstile — verifies before enabling CTA */}
        <TurnstileWidget onSuccess={handleTurnstileSuccess} />

        {/* CTA */}
        <motion.button
          className="mt-3 font-display text-xl font-semibold text-amber-950
            bg-gradient-to-b from-yellow-300 to-amber-500
            px-10 py-4 rounded-full border-2 border-yellow-400/60
            hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          animate={ctaReady ? {
            boxShadow: [
              '0 0 20px rgba(252,211,77,0.4)',
              '0 0 52px rgba(252,211,77,0.8)',
              '0 0 20px rgba(252,211,77,0.4)',
            ],
          } : {}}
          transition={{ duration: 2.2, repeat: Infinity }}
          onClick={handleClaim}
          disabled={!ctaReady}
        >
          {claimed
            ? 'Entrando…'
            : !turnstileToken
            ? 'Verificando…'
            : `RECLAMAR MI ${totalPercentage}% EN EL OASIS`}
        </motion.button>

        {/* Legal */}
        <div className="flex flex-col items-center gap-1 mt-1">
          <p className="font-ui text-[10px] text-white/30">
            +18 · Sujeto a{' '}
            <a href="/terms" className="underline">términos y condiciones</a> · Juego responsable
          </p>
          <p className="font-ui text-[10px] text-white/25">
            Bono válido sobre primer depósito · Requiere rollover ·{' '}
            <a href="/privacy" className="underline">Privacidad</a>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
