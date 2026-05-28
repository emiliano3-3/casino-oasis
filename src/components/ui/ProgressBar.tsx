import { motion } from 'framer-motion'

const PRIZE_LABELS: Record<number, string> = {
  1: '10% extra en fichas gratis',
  2: '5% extra en fichas gratis',
  3: '15% extra — ¡Premio completo!',
}

export function ProgressBar({ keys }: { keys: number }) {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 px-4 pt-3 pb-2 pointer-events-none select-none">
      <div className="flex items-center justify-center gap-2">
        {[0, 1, 2].map((i) => {
          const earned = i < keys
          return (
            <div key={i} className="flex items-center gap-1.5">
              <motion.div
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm transition-colors
                  ${earned
                    ? 'bg-key-gold border-yellow-400 text-amber-900'
                    : 'bg-black/30 border-white/20 text-white/30'
                  }`}
                animate={earned
                  ? { scale: [1, 1.25, 1], boxShadow: ['0 0 0px #FCD34D', '0 0 14px #FCD34D', '0 0 6px #FCD34D'] }
                  : { scale: 0.85 }
                }
                transition={{ duration: 0.5 }}
              >
                {earned ? '🔑' : '·'}
              </motion.div>
              {i < 2 && (
                <motion.div
                  className="h-0.5 w-10 rounded-full"
                  animate={{ backgroundColor: i < keys - 1 ? '#FCD34D' : 'rgba(255,255,255,0.15)' }}
                  transition={{ duration: 0.4 }}
                />
              )}
            </div>
          )
        })}
      </div>

      {keys > 0 && (
        <motion.p
          key={keys}
          className="text-center text-xs font-ui mt-1 text-yellow-300/90"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          Llaves: {keys}/3 — {PRIZE_LABELS[keys]}
        </motion.p>
      )}
    </div>
  )
}
