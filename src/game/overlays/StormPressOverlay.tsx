import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  onComplete: () => void
  onFail: () => void
  onStormStart: () => void
}

const HOLD_DURATION_MS = 4000
const TICK_MS = 50

export function StormPressOverlay({ onComplete, onFail, onStormStart }: Props) {
  const [progress, setProgress] = useState(0) // 0-100
  const [started, setStarted] = useState(false)
  const [warning, setWarning] = useState(false)
  const holdingRef = useRef(false)
  const progressRef = useRef(0)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const completedRef = useRef(false)

  useEffect(() => {
    onStormStart()
  }, [onStormStart])

  const startHold = useCallback(() => {
    if (completedRef.current) return
    holdingRef.current = true
    setWarning(false)
    setStarted(true)

    tickRef.current = setInterval(() => {
      if (!holdingRef.current) {
        clearInterval(tickRef.current!)
        return
      }
      progressRef.current = Math.min(progressRef.current + (TICK_MS / HOLD_DURATION_MS) * 100, 100)
      setProgress(progressRef.current)

      if (progressRef.current >= 100) {
        clearInterval(tickRef.current!)
        completedRef.current = true
        onComplete()
      }
    }, TICK_MS)
  }, [onComplete])

  const endHold = useCallback(() => {
    if (completedRef.current) return
    holdingRef.current = false
    clearInterval(tickRef.current!)

    if (progressRef.current > 0 && progressRef.current < 100) {
      setWarning(true)
      onFail()
      // Slide back
      const decay = setInterval(() => {
        progressRef.current = Math.max(progressRef.current - 2, 0)
        setProgress(progressRef.current)
        if (progressRef.current <= 0) clearInterval(decay)
      }, 30)
    }
  }, [onFail])

  // Pointer events for both mouse and touch
  const handlers = {
    onPointerDown: startHold,
    onPointerUp: endHold,
    onPointerLeave: endHold,
    onPointerCancel: endHold,
  }

  const strokeDash = 2 * Math.PI * 46 // circumference of r=46
  const offset = strokeDash * (1 - progress / 100)

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center">
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/50" />

      <motion.div
        className="relative z-10 flex flex-col items-center gap-5 text-center px-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Instruction text */}
        <p className="font-display text-2xl text-sand leading-snug">
          Una tormenta se acerca.
        </p>
        <p className="font-ui text-sm text-yellow-200/80">
          Mantené el dedo presionado para resistir.
        </p>

        {/* Hold button with circular progress ring */}
        <div
          className="relative mt-2 cursor-pointer select-none touch-none"
          {...handlers}
        >
          {/* SVG ring */}
          <svg width={112} height={112} className="absolute inset-0 -rotate-90">
            <circle cx={56} cy={56} r={46} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={7} />
            <circle
              cx={56} cy={56} r={46}
              fill="none"
              stroke={progress > 80 ? '#FCD34D' : '#F59E0B'}
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={strokeDash}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.05s linear, stroke 0.3s' }}
            />
          </svg>

          {/* Center circle */}
          <motion.div
            className="relative w-28 h-28 rounded-full flex items-center justify-center"
            style={{ background: 'radial-gradient(circle, rgba(146,64,14,0.9), rgba(69,26,3,0.95))' }}
            animate={started && holdingRef.current ? { scale: [1, 0.95, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            <span className="text-3xl">{progress >= 100 ? '✅' : '👆'}</span>
          </motion.div>
        </div>

        {/* Warning message */}
        <AnimatePresence>
          {warning && (
            <motion.p
              className="font-ui text-sm text-red-400 font-semibold"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              ¡No sueltes!
            </motion.p>
          )}
        </AnimatePresence>

        {/* Percentage hint */}
        {progress > 5 && progress < 100 && (
          <p className="font-ui text-xs text-white/40">{Math.round(progress)}%</p>
        )}
      </motion.div>
    </div>
  )
}
