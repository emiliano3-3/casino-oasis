import { AnimatePresence, motion } from 'framer-motion'

interface Props {
  message: string
  visible: boolean
}

export function KeyToast({ message, visible }: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed top-16 left-1/2 z-50 -translate-x-1/2
            bg-gradient-to-r from-amber-950/95 to-amber-900/95
            border border-yellow-500/40 rounded-2xl px-5 py-3
            font-ui text-sm font-medium text-yellow-300
            shadow-[0_4px_24px_rgba(0,0,0,0.5)] backdrop-blur-sm
            whitespace-nowrap"
          initial={{ opacity: 0, y: -16, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 340, damping: 22 }}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
