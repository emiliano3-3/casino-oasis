import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore, selectTotalBonus } from '../../store/gameStore'

export function BonusCounter() {
  const total = useGameStore(selectTotalBonus)
  const discovered = useGameStore((s) => s.discoveredTreasures.length)

  if (discovered === 0) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="flex justify-center pt-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={total}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full
              bg-black/50 border border-yellow-500/30 backdrop-blur-sm"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {/* Treasure slots */}
            {[1, 2, 3].map((id) => {
              const found = discovered >= id
              return (
                <motion.span
                  key={id}
                  className="text-base"
                  animate={found ? { scale: [1, 1.3, 1] } : {}}
                  transition={{ duration: 0.4 }}
                >
                  {found ? (id === 1 ? '🏺' : id === 2 ? '💎' : '🔮') : '·'}
                </motion.span>
              )
            })}

            <div className="w-px h-4 bg-yellow-500/30 mx-1" />

            <motion.span
              key={`pct-${total}`}
              className="font-display text-lg font-bold text-yellow-300"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 0.35 }}
            >
              +{total}%
            </motion.span>

            <span className="font-ui text-[11px] text-white/40">bono</span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
