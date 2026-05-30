import { useRef, useCallback } from 'react'
import { useAnimate } from 'framer-motion'

export interface MoneyAnimationHandle {
  flash: (amount: number) => void // positive = green, negative = red
}

export function useMoneyAnimation() {
  const [scope, animate] = useAnimate()
  const lastAmount = useRef<number | null>(null)

  const flash = useCallback(
    async (amount: number) => {
      if (!scope.current) return
      const color = amount >= 0 ? '#4ADE80' : '#F87171'
      await animate(scope.current, { color, scale: 1.12 }, { duration: 0.12 })
      await animate(scope.current, { color: '#FFFFFF', scale: 1 }, { duration: 0.35 })
      lastAmount.current = amount
    },
    [animate, scope]
  )

  return { scope, flash }
}

// ── Animated number counter (counts up/down with color flash) ──────────────────

import { useEffect, useState } from 'react'

export function useCountUp(target: number, duration = 600) {
  const [display, setDisplay] = useState(target)
  const [direction, setDirection] = useState<'up' | 'down' | null>(null)
  const prev = useRef(target)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (prev.current === target) return

    const start = prev.current
    const diff  = target - start
    setDirection(diff > 0 ? 'up' : 'down')
    prev.current = target

    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(start + diff * eased))
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setDisplay(target)
        setTimeout(() => setDirection(null), 400)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [target, duration])

  return { display, direction }
}
