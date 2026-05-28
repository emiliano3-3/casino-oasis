/**
 * MockCanvas — visual placeholder for the Rive scene.
 * Simulates the desert environment with CSS + Framer Motion.
 * Replace with <RiveCanvas /> when the client delivers desert-scene.riv.
 */
import { motion, AnimatePresence } from 'framer-motion'
import type { GameStage } from '../store/gameStore'

interface Props {
  stage: GameStage
  mirageVisible: boolean
  onTreasure1Click: () => void
  onTreasure2Click: () => void
  onMirageClick: () => void
  onTreasure3Click: () => void
}

// ── Sky backgrounds per stage ──────────────────────────────────────────────
const SKY: Record<GameStage, string> = {
  0: 'linear-gradient(180deg, #1a0800 0%, #3D1A00 100%)',
  1: 'linear-gradient(180deg, #FBBF24 0%, #F59E0B 45%, #D97706 75%, #92400E 100%)',
  2: 'linear-gradient(180deg, #F59E0B 0%, #D97706 50%, #92400E 100%)',
  3: 'linear-gradient(180deg, #451A03 0%, #78350F 50%, #92400E 100%)',
  4: 'linear-gradient(180deg, #FDE68A 0%, #FBBF24 35%, #F59E0B 65%, #D97706 100%)',
}

// ── Dune SVG path ──────────────────────────────────────────────────────────
function DuneSvg({ fill, className }: { fill: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      className={`absolute bottom-0 left-0 w-full ${className ?? ''}`}
    >
      <path
        d="M0,160 C120,200 240,120 360,150 C480,180 600,100 720,130 C840,160 960,80 1080,110 C1200,140 1320,180 1440,140 L1440,220 L0,220 Z"
        fill={fill}
      />
    </svg>
  )
}

// ── Sand particles (CSS only) ──────────────────────────────────────────────
function SandParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-yellow-200/30"
          style={{
            width: 2 + (i % 4),
            height: 2 + (i % 4),
            left: `${(i * 37) % 100}%`,
            top: `${(i * 17) % 80}%`,
          }}
          animate={{
            x: [0, -60 - (i % 40) * 2],
            y: [(i % 10) - 5, -(i % 8)],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: 1.5 + (i % 4) * 0.5,
            repeat: Infinity,
            delay: (i * 0.18) % 3,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  )
}

// ── Sun ───────────────────────────────────────────────────────────────────
function Sun({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="absolute top-[8%] right-[18%] w-20 h-20 rounded-full"
          style={{ background: 'radial-gradient(circle, #FEF3C7 0%, #FBBF24 50%, rgba(251,191,36,0) 100%)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, boxShadow: ['0 0 40px 20px rgba(251,191,36,0.4)', '0 0 70px 35px rgba(251,191,36,0.6)', '0 0 40px 20px rgba(251,191,36,0.4)'] }}
          exit={{ opacity: 0 }}
          transition={{ boxShadow: { duration: 3, repeat: Infinity, ease: 'easeInOut' } }}
        />
      )}
    </AnimatePresence>
  )
}

// ── Palm tree (stage 1) ───────────────────────────────────────────────────
function PalmTree({ onChestClick }: { onChestClick: () => void }) {
  return (
    <motion.div
      className="absolute bottom-[28%] left-1/2 -translate-x-1/2 flex flex-col items-center"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      {/* Fronds */}
      <div className="relative w-28 h-20 mb-1">
        {[-40, -20, 0, 20, 40].map((deg, i) => (
          <motion.div
            key={i}
            className="absolute bottom-0 left-1/2 origin-bottom-left"
            style={{ rotate: deg, width: 56, height: 10, marginLeft: -4 }}
            animate={{ rotate: [deg, deg + 4, deg - 4, deg] }}
            transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="w-full h-full rounded-full bg-green-700" style={{ borderRadius: '50% 50% 50% 0' }} />
          </motion.div>
        ))}
      </div>
      {/* Trunk */}
      <div className="w-5 bg-gradient-to-b from-amber-700 to-amber-900 rounded-b-sm" style={{ height: 120 }} />

      {/* Chest at base — the clickable treasure */}
      <motion.button
        className="absolute -bottom-3 left-1/2 -translate-x-1/2 cursor-pointer"
        whileTap={{ scale: 0.92 }}
        onClick={onChestClick}
      >
        {/* Glow pulse */}
        <motion.div
          className="absolute inset-0 rounded-lg blur-md bg-yellow-400/60"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        {/* Chest body */}
        <div className="relative w-12 h-10 bg-amber-800 rounded-md border-2 border-yellow-500 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[44%] bg-amber-700 border-b-2 border-yellow-500" />
          <div className="absolute inset-x-0 top-0 h-full" style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.08) 0%, transparent 50%)' }} />
          {/* Lock */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-yellow-400 rounded-sm" />
        </div>
        <p className="mt-1 text-center text-yellow-300 text-[10px] font-ui animate-pulse">Toca</p>
      </motion.button>
    </motion.div>
  )
}

// ── Rock + Mirage (stage 2) ───────────────────────────────────────────────
function RockAndMirage({
  mirageVisible,
  onRockClick,
  onMirageClick,
}: {
  mirageVisible: boolean
  onRockClick: () => void
  onMirageClick: () => void
}) {
  return (
    <>
      {/* Mirage (right) */}
      <AnimatePresence>
        {mirageVisible && (
          <motion.button
            className="absolute bottom-[32%] right-[16%] flex flex-col items-center cursor-pointer"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.04, 1] }}
            exit={{ opacity: 0, scale: 0.2, filter: 'blur(8px)' }}
            transition={{ duration: 2.5, repeat: Infinity }}
            onClick={onMirageClick}
          >
            <div className="w-20 h-14 rounded-full bg-sky-400/40 border border-sky-300/50 blur-[2px] flex items-center justify-center">
              <span className="text-2xl">🌊</span>
            </div>
            <p className="mt-1 text-sky-300 text-[10px] font-ui">¿Un oasis?</p>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Rock (left) */}
      <motion.button
        className="absolute bottom-[28%] left-[18%] flex flex-col items-center cursor-pointer"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.7 }}
        whileTap={{ scale: 0.93 }}
        onClick={onRockClick}
      >
        <motion.div
          className="relative"
          animate={{ filter: ['drop-shadow(0 0 6px #FCD34D)', 'drop-shadow(0 0 16px #FCD34D)', 'drop-shadow(0 0 6px #FCD34D)'] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {/* Rock body */}
          <div className="w-20 h-16 bg-stone-600 rounded-[40%_60%_50%_55%]" />
          {/* Gem crack */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl">💎</span>
          </div>
        </motion.div>
        <p className="mt-1 text-yellow-300 text-[10px] font-ui animate-pulse">Toca</p>
      </motion.button>
    </>
  )
}

// ── Chest (stage 3, post-storm) ───────────────────────────────────────────
function AncientChest({ onChestClick }: { onChestClick: () => void }) {
  return (
    <motion.button
      className="absolute bottom-[26%] left-1/2 -translate-x-1/2 flex flex-col items-center cursor-pointer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      whileTap={{ scale: 0.9 }}
      onClick={onChestClick}
    >
      <motion.div
        className="relative"
        animate={{ filter: ['drop-shadow(0 0 8px #F59E0B)', 'drop-shadow(0 0 20px #F59E0B)', 'drop-shadow(0 0 8px #F59E0B)'] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      >
        <div className="w-16 h-12 bg-amber-950 rounded-md border-2 border-amber-600 flex items-center justify-center">
          <span className="text-2xl">🏺</span>
        </div>
        {/* Half-buried sand */}
        <div className="absolute -bottom-2 left-0 right-0 h-4 bg-[#D4B896] rounded-b-md" />
      </motion.div>
      <p className="mt-2 text-yellow-300 text-[10px] font-ui animate-pulse">Tocá el cofre</p>
    </motion.button>
  )
}

// ── Oasis scene (stage 4) ─────────────────────────────────────────────────
function OasisScene() {
  return (
    <motion.div
      className="absolute inset-0 flex items-end justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
    >
      {/* Water pool */}
      <div className="absolute bottom-[22%] left-1/2 -translate-x-1/2 w-48 h-16 rounded-full"
        style={{ background: 'radial-gradient(ellipse, #38BDF8 0%, #0EA5E9 60%, rgba(14,165,233,0.4) 100%)', boxShadow: '0 0 30px 10px rgba(56,189,248,0.3)' }}
      />
      {/* Palm trees */}
      {[-90, -40, 40, 90].map((x, i) => (
        <div key={i} className="absolute bottom-[30%] flex flex-col items-center" style={{ left: `calc(50% + ${x}px)` }}>
          <div className="w-3 h-20 bg-amber-800 rounded-sm" />
          <div className="absolute top-0 w-10 h-10 rounded-full" style={{ background: 'radial-gradient(circle, #166534, transparent)' }} />
        </div>
      ))}
      {/* Tent */}
      <div className="absolute bottom-[28%] left-1/2 -translate-x-1/2"
        style={{ width: 0, height: 0, borderLeft: '40px solid transparent', borderRight: '40px solid transparent', borderBottom: '60px solid #B45309' }}
      />
      {/* Gems & gold scattered */}
      {['💎', '💰', '🔮', '💎', '🪙', '🟡', '💎'].map((emoji, i) => (
        <motion.span
          key={i}
          className="absolute text-lg"
          style={{ bottom: `${22 + (i % 4) * 4}%`, left: `${30 + i * 6}%` }}
          animate={{ y: [0, -4, 0], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.2 }}
        >
          {emoji}
        </motion.span>
      ))}
      {/* Ambient light glow */}
      <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 w-80 h-40 rounded-full"
        style={{ background: 'radial-gradient(ellipse, rgba(253,230,138,0.2) 0%, transparent 70%)' }}
      />
    </motion.div>
  )
}

// ── Main export ────────────────────────────────────────────────────────────
export function MockCanvas({
  stage,
  mirageVisible,
  onTreasure1Click,
  onTreasure2Click,
  onMirageClick,
  onTreasure3Click,
}: Props) {
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden select-none"
      animate={{ background: SKY[stage] }}
      transition={{ duration: 1.5 }}
    >
      {/* Sun */}
      <Sun visible={stage === 1 || stage === 2 || stage === 4} />

      {/* Far pyramids (decorative) */}
      {(stage === 1 || stage === 2 || stage === 4) && (
        <div className="absolute bottom-[42%] left-1/2 -translate-x-1/2 flex gap-16 opacity-30">
          {[40, 55, 38].map((h, i) => (
            <div key={i} style={{ width: 0, height: 0, borderLeft: `${h * 0.6}px solid transparent`, borderRight: `${h * 0.6}px solid transparent`, borderBottom: `${h}px solid #C4A27A` }} />
          ))}
        </div>
      )}

      {/* Hawk flying across */}
      {stage >= 1 && stage <= 3 && (
        <motion.div
          className="absolute top-[18%] text-2xl pointer-events-none"
          initial={{ x: '110vw', y: 0 }}
          animate={{ x: '-10vw', y: [0, -20, 10, -15, 0] }}
          transition={{ duration: 18, repeat: Infinity, repeatDelay: 12, ease: 'linear' }}
        >
          🦅
        </motion.div>
      )}

      {/* Scarab beetle */}
      {stage >= 1 && stage <= 3 && (
        <motion.div
          className="absolute bottom-[34%] text-sm pointer-events-none"
          initial={{ x: '-5vw' }}
          animate={{ x: '105vw' }}
          transition={{ duration: 30, repeat: Infinity, repeatDelay: 20, ease: 'linear' }}
        >
          🪲
        </motion.div>
      )}

      {/* Sand particles (storm visible in stage 3) */}
      {stage === 3 && <SandParticles />}
      {/* Subtle ambient particles other stages */}
      {(stage === 1 || stage === 2) && (
        <div className="opacity-30"><SandParticles /></div>
      )}

      {/* Dune layers (parallax) */}
      {/* Far dune */}
      <DuneSvg fill={stage === 3 ? '#5C2B0A' : '#C4A27A'} className="h-32 opacity-60" />
      {/* Mid dune */}
      <DuneSvg fill={stage === 3 ? '#78350F' : '#D4B896'} className="h-28" />
      {/* Near dune */}
      <DuneSvg fill={stage === 3 ? '#92400E' : '#E6D3A3'} className="h-20" />

      {/* Stage interactive elements */}
      <AnimatePresence mode="wait">
        {stage === 1 && (
          <motion.div key="stage1" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <PalmTree onChestClick={onTreasure1Click} />
          </motion.div>
        )}
        {stage === 2 && (
          <motion.div key="stage2" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <RockAndMirage mirageVisible={mirageVisible} onRockClick={onTreasure2Click} onMirageClick={onMirageClick} />
          </motion.div>
        )}
        {stage === 3 && (
          <motion.div key="stage3" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AncientChest onChestClick={onTreasure3Click} />
          </motion.div>
        )}
        {stage === 4 && (
          <motion.div key="stage4" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <OasisScene />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Heat shimmer overlay (stages 1-2) */}
      {(stage === 1 || stage === 2) && (
        <motion.div
          className="absolute bottom-[28%] left-0 right-0 h-8 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, transparent, rgba(251,191,36,0.08), transparent)', filter: 'blur(2px)' }}
          animate={{ scaleX: [1, 1.02, 0.98, 1], opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 4, repeat: Infinity }}
        />
      )}
    </motion.div>
  )
}
