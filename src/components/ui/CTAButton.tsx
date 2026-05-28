import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface Props {
  onClick: () => void
  children: ReactNode
  variant?: 'primary' | 'ghost'
  className?: string
  disabled?: boolean
}

export function CTAButton({ onClick, children, variant = 'primary', className = '', disabled }: Props) {
  if (variant === 'ghost') {
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`font-ui text-sm text-white/50 underline underline-offset-2
          hover:text-white/80 transition-colors disabled:opacity-30 ${className}`}
      >
        {children}
      </button>
    )
  }

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={`relative font-display text-2xl font-semibold text-amber-950
        bg-gradient-to-b from-yellow-300 to-amber-500
        px-12 py-4 rounded-full border-2 border-yellow-400/60
        hover:brightness-110 active:scale-95 transition-all
        disabled:opacity-40 disabled:pointer-events-none ${className}`}
      animate={{
        boxShadow: [
          '0 0 20px rgba(252,211,77,0.35)',
          '0 0 44px rgba(252,211,77,0.75)',
          '0 0 20px rgba(252,211,77,0.35)',
        ],
      }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.button>
  )
}
