import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface Props {
  onStart: () => void
}

export function HookOverlay({ onStart }: Props) {
  const [maskRadius, setMaskRadius] = useState(0)

  // Eye-opening mask: animate clip-path circle radius 0 → 150%
  useEffect(() => {
    const t = setTimeout(() => setMaskRadius(150), 50)
    return () => clearTimeout(t)
  }, [])

  return (
    <div
      className="absolute inset-0 z-20 flex flex-col items-center justify-center"
      style={{
        clipPath: `circle(${maskRadius}% at 50% 50%)`,
        transition: 'clip-path 1.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        background: 'rgba(0,0,0,0.55)',
        backdropFilter: 'blur(1px)',
      }}
    >
      <motion.div
        className="flex flex-col items-center gap-5 px-6 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6, duration: 0.9 }}
      >
        {/* Logo / badge */}
        <motion.div
          className="text-4xl mb-1"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          🌴
        </motion.div>

        <h1 className="font-display text-3xl sm:text-4xl text-sand leading-tight">
          Estás perdido<br />en el desierto.
        </h1>

        <p className="font-ui text-base text-yellow-200/80 max-w-xs">
          Encontrá tesoros y armá tu<br />
          <span className="text-yellow-300 font-semibold">bono de bienvenida</span>.
        </p>

        <motion.button
          className="mt-4 font-display text-xl font-semibold text-amber-950
            bg-gradient-to-b from-yellow-300 to-amber-500
            px-10 py-3.5 rounded-full border-2 border-yellow-400/60
            hover:brightness-110 active:scale-95 transition-all"
          animate={{
            boxShadow: [
              '0 0 20px rgba(252,211,77,0.35)',
              '0 0 48px rgba(252,211,77,0.75)',
              '0 0 20px rgba(252,211,77,0.35)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          onClick={onStart}
        >
          EMPEZAR EL VIAJE
        </motion.button>

        <p className="font-ui text-[11px] text-white/30 mt-2">+18 · Jugá con responsabilidad</p>
      </motion.div>
    </div>
  )
}
