/**
 * Spinning "slot machine" that counts up then lands on the real percentage.
 * The value is already determined before this renders — the animation is purely cosmetic.
 */
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { TreasureReward } from '../../utils/rewards'
import { rarityColor, rarityLabel } from '../../utils/rewards'

interface Props {
  reward: TreasureReward
  onDone: () => void
}

const SPIN_VALUES = [5, 7, 9, 11, 13, 15, 8, 10, 12, 6, 14]
const SPIN_DURATION_MS = 1800

export function DiscoveryRolodex({ reward, onDone }: Props) {
  const [spinning, setSpinning] = useState(true)
  const [displayPct, setDisplayPct] = useState(SPIN_VALUES[0])
  const [phase, setPhase] = useState<'spin' | 'result'>('spin')

  useEffect(() => {
    let frame = 0
    const interval = setInterval(() => {
      frame++
      setDisplayPct(SPIN_VALUES[frame % SPIN_VALUES.length])
    }, 100)

    const timer = setTimeout(() => {
      clearInterval(interval)
      setSpinning(false)
      setDisplayPct(reward.percentage)
      setPhase('result')
    }, SPIN_DURATION_MS)

    return () => {
      clearInterval(interval)
      clearTimeout(timer)
    }
  }, [reward.percentage])

  useEffect(() => {
    if (phase !== 'result') return
    const t = setTimeout(onDone, 2600)
    return () => clearTimeout(t)
  }, [phase, onDone])

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
      <motion.div
        className="flex flex-col items-center gap-3 px-8 py-6 rounded-3xl text-center"
        style={{ background: 'rgba(20,8,0,0.88)', border: '1px solid rgba(252,211,77,0.3)', backdropFilter: 'blur(8px)' }}
        initial={{ opacity: 0, scale: 0.75, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        {/* Treasure icon */}
        <div className="text-4xl">{reward.treasureId === 1 ? '🏺' : reward.treasureId === 2 ? '💎' : '🔮'}</div>

        {/* Spinning number */}
        <div className="relative overflow-hidden h-20 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.span
              key={displayPct}
              className="text-7xl font-display font-bold leading-none"
              style={{ color: phase === 'result' ? rarityColor(reward.rarityTier) : '#FCD34D' }}
              initial={{ y: spinning ? 30 : 0, opacity: spinning ? 0 : 1 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              transition={{ duration: spinning ? 0.08 : 0.3 }}
            >
              {displayPct}%
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Rarity label — only after spin */}
        <AnimatePresence>
          {phase === 'result' && (
            <motion.div
              className="flex flex-col items-center gap-1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <span
                className="text-sm font-ui font-semibold tracking-wider uppercase"
                style={{ color: rarityColor(reward.rarityTier) }}
              >
                {rarityLabel(reward.rarityTier)}
              </span>
              <p className="text-yellow-200/80 text-sm font-ui">
                +{reward.percentage}% en tu primer depósito
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
