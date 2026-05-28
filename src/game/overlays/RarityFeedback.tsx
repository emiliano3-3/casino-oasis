/**
 * Visual burst on treasure discovery — intensity scales with rarity tier.
 * Renders briefly then unmounts.
 */
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import type { TreasureReward } from '../../utils/rewards'
import { rarityColor } from '../../utils/rewards'

interface Props {
  reward: TreasureReward
  onDone: () => void
}

const PARTICLE_COUNTS: Record<TreasureReward['rarityTier'], number> = {
  común: 8,
  raro: 16,
  legendario: 28,
}

export function RarityFeedback({ reward, onDone }: Props) {
  const count = PARTICLE_COUNTS[reward.rarityTier]
  const color = rarityColor(reward.rarityTier)
  const isLegendary = reward.rarityTier === 'legendario'

  useEffect(() => {
    const t = setTimeout(onDone, isLegendary ? 1800 : 900)
    return () => clearTimeout(t)
  }, [isLegendary, onDone])

  return (
    <div className="absolute inset-0 z-25 pointer-events-none flex items-center justify-center overflow-hidden">
      {/* Screen flash */}
      <motion.div
        className="absolute inset-0"
        style={{ background: color }}
        initial={{ opacity: 0.4 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
      />

      {/* Particles burst */}
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * 360
        const distance = 80 + Math.random() * 120
        const rad = (angle * Math.PI) / 180
        return (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{ background: color, left: '50%', top: '50%' }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(rad) * distance,
              y: Math.sin(rad) * distance,
              opacity: 0,
              scale: 0.2,
            }}
            transition={{ duration: 0.7, ease: 'easeOut', delay: i * 0.01 }}
          />
        )
      })}

      {/* Legendary: extra rays */}
      {isLegendary &&
        Array.from({ length: 8 }).map((_, i) => {
          const angle = (i / 8) * 360
          return (
            <motion.div
              key={`ray-${i}`}
              className="absolute h-0.5 origin-left"
              style={{
                background: `linear-gradient(90deg, ${color}, transparent)`,
                left: '50%',
                top: '50%',
                rotate: `${angle}deg`,
                width: 0,
              }}
              animate={{ width: ['0px', '200px', '0px'] }}
              transition={{ duration: 0.8, delay: 0.1 }}
            />
          )
        })}

      {/* Legendary: screen shake (CSS transform) */}
      {isLegendary && (
        <motion.div
          className="absolute inset-0"
          animate={{ x: [0, -6, 6, -4, 4, -2, 2, 0] }}
          transition={{ duration: 0.5, delay: 0.1 }}
        />
      )}
    </div>
  )
}
