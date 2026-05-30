/**
 * MockCanvas — premium desert scene with inline SVG + Framer Motion.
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

// ── Sky gradients ──────────────────────────────────────────────────────────
const SKY: Record<GameStage, string> = {
  0: 'linear-gradient(180deg,#0D0500 0%,#1a0800 55%,#3D1A00 100%)',
  1: 'linear-gradient(180deg,#FF6B00 0%,#FF8C00 20%,#FBBF24 45%,#F59E0B 70%,#92400E 100%)',
  2: 'linear-gradient(180deg,#FF5500 0%,#F97316 25%,#D97706 55%,#92400E 100%)',
  3: 'linear-gradient(180deg,#0A0200 0%,#3B0A00 25%,#78350F 65%,#92400E 100%)',
  4: 'linear-gradient(180deg,#FFF7E0 0%,#FDE68A 18%,#FBBF24 48%,#F59E0B 78%,#B45309 100%)',
}

// ── Sun ────────────────────────────────────────────────────────────────────
function Sun({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="absolute"
          style={{ top: '7%', right: '16%' }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        >
          {/* Light rays */}
          {[0,30,60,90,120,150,180,210,240,270,300,330].map((deg, i) => (
            <motion.div
              key={i}
              className="absolute origin-left"
              style={{
                width: 70 + (i % 3) * 20,
                height: 1.5,
                left: 40,
                top: 40,
                rotate: deg,
                background: 'linear-gradient(90deg,rgba(255,220,100,0.5),transparent)',
              }}
              animate={{ opacity: [0.3, 0.7, 0.3], scaleX: [0.9, 1.1, 0.9] }}
              transition={{ duration: 3 + i * 0.2, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
          {/* Sun core */}
          <motion.div
            className="relative rounded-full"
            style={{
              width: 80, height: 80,
              background: 'radial-gradient(circle,#FFF9C4 0%,#FBBF24 40%,rgba(251,191,36,0) 100%)',
              boxShadow: '0 0 60px 30px rgba(251,191,36,0.35)',
            }}
            animate={{ boxShadow: [
              '0 0 50px 24px rgba(251,191,36,0.3)',
              '0 0 80px 40px rgba(251,191,36,0.5)',
              '0 0 50px 24px rgba(251,191,36,0.3)',
            ]}}
            transition={{ duration: 4, repeat: Infinity }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ── Dunes (4 parallax layers) ──────────────────────────────────────────────
const DUNE_LAYERS = [
  { d: 'M0,68 C120,20 280,55 440,38 C600,20 740,52 900,32 C1060,12 1220,45 1440,28 L1440,100 L0,100 Z', fill: '#8B6340', opacity: 0.45, h: '48%', speed: 8 },
  { d: 'M0,55 C180,15 340,48 520,28 C700,8 860,42 1040,22 C1220,2 1340,38 1440,20 L1440,100 L0,100 Z', fill: '#B8895A', opacity: 0.6, h: '42%', speed: 5 },
  { d: 'M0,62 C160,28 300,58 480,38 C660,18 820,50 1000,30 C1180,10 1320,42 1440,25 L1440,100 L0,100 Z', fill: '#D4A96A', opacity: 0.85, h: '36%', speed: 3 },
  { d: 'M0,70 C140,45 300,68 480,52 C660,36 820,62 1000,46 C1180,30 1340,55 1440,42 L1440,100 L0,100 Z', fill: '#E8C98A', opacity: 1, h: '28%', speed: 0 },
]

function Dunes({ storm }: { storm: boolean }) {
  const fills = storm
    ? ['#3B1A08','#5C2B0A','#78350F','#92400E']
    : DUNE_LAYERS.map(l => l.fill)

  return (
    <>
      {DUNE_LAYERS.map((layer, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          className="absolute left-0 w-full pointer-events-none"
          style={{ bottom: 0, height: layer.h }}
          animate={{ x: layer.speed ? [0, -layer.speed, 0] : 0 }}
          transition={{ duration: 8 + i * 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.path
            d={layer.d}
            animate={{ fill: fills[i] }}
            transition={{ duration: 1.5 }}
            opacity={layer.opacity}
          />
          {/* Crest highlight */}
          {i === 2 && (
            <path
              d={layer.d}
              fill="none"
              stroke="rgba(255,236,179,0.25)"
              strokeWidth="1.5"
            />
          )}
        </motion.svg>
      ))}
      {/* Heat shimmer band */}
      <motion.div
        className="absolute left-0 right-0 pointer-events-none"
        style={{ bottom: '28%', height: 40,
          background: 'linear-gradient(180deg,transparent,rgba(251,191,36,0.07),transparent)',
          filter: 'blur(3px)',
        }}
        animate={{ scaleX: [1,1.015,0.985,1], opacity: [0.4,0.9,0.4] }}
        transition={{ duration: 5, repeat: Infinity }}
      />
    </>
  )
}

// ── Pyramids ───────────────────────────────────────────────────────────────
function Pyramids() {
  return (
    <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none flex gap-14"
      style={{ bottom: '44%', opacity: 0.22 }}>
      {[[44,56],[60,76],[40,51]].map(([w,h], i) => (
        <div key={i} style={{
          width: 0, height: 0,
          borderLeft: `${w}px solid transparent`,
          borderRight: `${w}px solid transparent`,
          borderBottom: `${h}px solid #C4A27A`,
          filter: 'blur(0.5px)',
        }}/>
      ))}
    </div>
  )
}

// ── Palm tree (SVG inline) ─────────────────────────────────────────────────
function PalmTree({ onChestClick }: { onChestClick: () => void }) {
  const fronds = [
    { d: 'M70,72 Q92,50 122,32 Q105,55 88,68 Z', hi: 'M70,72 Q94,52 122,32 Q107,57 90,67', rot: 0 },
    { d: 'M70,72 Q48,50 18,32 Q35,55 52,68 Z', hi: 'M70,72 Q46,52 18,32 Q33,57 50,67', rot: 0 },
    { d: 'M70,72 Q68,46 64,12 Q74,42 74,72 Z', hi: '', rot: 0 },
    { d: 'M70,72 Q96,68 128,62 Q106,76 84,78 Z', hi: 'M70,72 Q98,69 128,62 Q108,77 86,77', rot: 0 },
    { d: 'M70,72 Q44,68 12,62 Q34,76 56,78 Z', hi: 'M70,72 Q42,69 12,62 Q32,77 54,77', rot: 0 },
    { d: 'M70,72 Q98,80 124,96 Q100,86 78,80 Z', hi: '', rot: 0 },
    { d: 'M70,72 Q42,80 16,96 Q40,86 62,80 Z', hi: '', rot: 0 },
  ]
  const swings = [6, -5, 3, 4, -4, 2, -2]

  return (
    <motion.div
      className="absolute"
      style={{ bottom: '28%', left: '50%', transform: 'translateX(-50%)' }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
    >
      <svg width="140" height="240" viewBox="0 0 140 240" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="trunk" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5D3A1A"/>
            <stop offset="40%" stopColor="#8B5E3C"/>
            <stop offset="100%" stopColor="#4A2800"/>
          </linearGradient>
          <linearGradient id="frondD" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2E7D32"/>
            <stop offset="100%" stopColor="#1B5E20"/>
          </linearGradient>
          <linearGradient id="frondH" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#66BB6A"/>
            <stop offset="100%" stopColor="#388E3C"/>
          </linearGradient>
        </defs>
        {/* Trunk */}
        <path d="M66,235 Q60,192 63,152 Q65,116 68,80 Q72,116 74,152 Q76,192 74,235 Z"
          fill="url(#trunk)" />
        {[200,180,160,140,120].map((y, i) => (
          <path key={i} d={`M${63+i*0.3},${y} Q70,${y+2} ${77-i*0.3},${y}`}
            fill="none" stroke="#3E1F00" strokeWidth="1" opacity="0.45"/>
        ))}
        {/* Coconuts */}
        <circle cx="64" cy="86" r="5.5" fill="#6D4C41" stroke="#3E2723" strokeWidth="0.8"/>
        <circle cx="75" cy="82" r="5" fill="#6D4C41" stroke="#3E2723" strokeWidth="0.8"/>
        <circle cx="69" cy="91" r="4.5" fill="#5D4037" stroke="#3E2723" strokeWidth="0.8"/>
        {/* Fronds */}
        {fronds.map((f, i) => (
          <motion.g key={i}
            style={{ transformOrigin: '70px 72px' }}
            animate={{ rotate: [0, swings[i], -swings[i]*0.6, 0] }}
            transition={{ duration: 3 + i * 0.35, repeat: Infinity, ease: 'easeInOut', delay: i * 0.22 }}
          >
            <path d={f.d} fill="url(#frondD)" stroke="#1B5E20" strokeWidth="0.5"/>
            {f.hi && <path d={f.hi} fill="none" stroke="url(#frondH)" strokeWidth="1.6" opacity="0.72"/>}
          </motion.g>
        ))}
      </svg>

      {/* Chest at base */}
      <motion.button
        className="absolute cursor-pointer"
        style={{ bottom: -8, left: '50%', transform: 'translateX(-50%)' }}
        whileTap={{ scale: 0.9 }}
        onClick={onChestClick}
      >
        <motion.div
          className="absolute inset-0 rounded-lg"
          style={{ filter: 'blur(10px)', background: 'rgba(255,215,0,0.55)' }}
          animate={{ scale: [1,1.35,1], opacity: [0.45,0.9,0.45] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <svg width="90" height="78" viewBox="0 0 140 120" style={{ position: 'relative' }}>
          <defs>
            <linearGradient id="cb" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8B4513"/><stop offset="100%" stopColor="#3E1A00"/>
            </linearGradient>
            <linearGradient id="cl" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#A0522D"/><stop offset="100%" stopColor="#5C2800"/>
            </linearGradient>
            <linearGradient id="cg" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B8860B"/>
              <stop offset="45%" stopColor="#FFD700"/>
              <stop offset="100%" stopColor="#B8860B"/>
            </linearGradient>
          </defs>
          <rect x="14" y="62" width="112" height="48" rx="5" fill="url(#cb)" stroke="#1E0A00" strokeWidth="1.5"/>
          <rect x="14" y="74" width="112" height="7" fill="url(#cg)" opacity="0.9"/>
          <rect x="14" y="90" width="112" height="5" fill="url(#cg)" opacity="0.7"/>
          <path d="M14 62 Q14 38 70 36 Q126 38 126 62 Z" fill="url(#cl)" stroke="#1E0A00" strokeWidth="1.5"/>
          <path d="M14 62 Q14 52 70 50 Q126 52 126 62" fill="none" stroke="url(#cg)" strokeWidth="4" opacity="0.85"/>
          <rect x="58" y="60" width="24" height="20" rx="4" fill="url(#cg)" stroke="#6B5200" strokeWidth="1.2"/>
          <circle cx="70" cy="67" r="5" fill="#2D1000"/>
          <rect x="67.5" y="67" width="5" height="8" rx="1.5" fill="#2D1000"/>
          {[22,118].map(cx => [76,97].map(cy => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="url(#cg)" stroke="#7A5800" strokeWidth="0.8"/>
          )))}
        </svg>
        <p className="text-center text-yellow-300 text-[11px] font-ui animate-pulse mt-0.5">Toca</p>
      </motion.button>
    </motion.div>
  )
}

// ── Rock with gem (Stage 2) ────────────────────────────────────────────────
function RockGem({ onRockClick }: { onRockClick: () => void }) {
  return (
    <motion.button
      className="absolute cursor-pointer"
      style={{ bottom: '28%', left: '18%' }}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3, duration: 0.7 }}
      whileTap={{ scale: 0.93 }}
      onClick={onRockClick}
    >
      <svg width="110" height="100" viewBox="0 0 120 110" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="rock" x1="10%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#78716C"/><stop offset="100%" stopColor="#292524"/>
          </linearGradient>
          <linearGradient id="gf" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0F7FA"/><stop offset="40%" stopColor="#00BCD4"/><stop offset="100%" stopColor="#006064"/>
          </linearGradient>
          <linearGradient id="gs" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4DD0E1"/><stop offset="100%" stopColor="#00838F"/>
          </linearGradient>
          <radialGradient id="gg" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.8"/>
            <stop offset="100%" stopColor="#00BCD4" stopOpacity="0"/>
          </radialGradient>
        </defs>
        <path d="M18 88 Q12 68 20 48 Q28 28 48 20 Q62 14 78 18 Q96 22 104 38 Q114 56 108 76 Q102 92 86 96 Q70 100 50 98 Q30 96 18 88 Z"
          fill="url(#rock)" stroke="#1C1917" strokeWidth="1.2"/>
        <path d="M24 72 Q20 54 28 38 Q36 24 52 18" fill="none" stroke="#A8A29E" strokeWidth="6" strokeLinecap="round" opacity="0.28"/>
        {[34,88,88,30,60,74,42].map((x2,i) => {
          const y2s=[34,32,66,70,22,86,82]; return (
          <line key={i} x1="60" y1="55" x2={x2} y2={y2s[i]} stroke="#C8B8A8" strokeWidth="1.1" opacity="0.75"/>
        )})}
        <motion.circle cx="60" cy="55" r="28" fill="url(#gg)"
          animate={{ scale:[0.9,1.2,0.9], opacity:[0.6,1,0.6] }}
          transition={{ duration:2, repeat:Infinity }}/>
        <polygon points="60,30 72,40 78,54 72,68 60,74 48,68 42,54 48,40" fill="url(#gf)" stroke="#00ACC1" strokeWidth="1.2"/>
        <polygon points="60,30 70,40 60,46 50,40" fill="rgba(255,255,255,0.55)"/>
        <polygon points="42,54 50,40 60,46 50,58" fill="url(#gs)" opacity="0.72"/>
        <polygon points="78,54 70,40 60,46 70,58" fill="url(#gs)" opacity="0.55"/>
        <polygon points="48,68 60,74 72,68 60,85" fill="url(#gf)" opacity="0.85" stroke="#00ACC1" strokeWidth="0.7"/>
        <ellipse cx="53" cy="38" rx="5" ry="3.5" fill="white" opacity="0.75" transform="rotate(-20 53 38)"/>
      </svg>
      <p className="text-center text-yellow-300 text-[11px] font-ui animate-pulse">Toca</p>
    </motion.button>
  )
}

// ── Mirage ─────────────────────────────────────────────────────────────────
function Mirage({ onMirageClick }: { onMirageClick: () => void }) {
  return (
    <motion.button
      className="absolute cursor-pointer flex flex-col items-center"
      style={{ bottom: '32%', right: '15%' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0.55, 1, 0.55] }}
      exit={{ opacity: 0, scale: 0.2, filter: 'blur(10px)' }}
      transition={{ duration: 2.8, repeat: Infinity }}
      onClick={onMirageClick}
    >
      <svg width="200" height="120" viewBox="0 0 240 140">
        <defs>
          <radialGradient id="mp" cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.7"/>
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0"/>
          </radialGradient>
          <radialGradient id="mg" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.6"/>
            <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0"/>
          </radialGradient>
          <linearGradient id="sl" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)"/>
            <stop offset="50%" stopColor="rgba(255,255,255,0.85)"/>
            <stop offset="100%" stopColor="rgba(255,255,255,0)"/>
          </linearGradient>
        </defs>
        <ellipse cx="120" cy="88" rx="108" ry="42" fill="url(#mp)" filter="url(#mblur)"/>
        <ellipse cx="120" cy="90" rx="84" ry="30" fill="url(#mp)"/>
        <ellipse cx="100" cy="78" rx="48" ry="16" fill="url(#mg)"/>
        {[76,85,93,101,108].map((y,i) => (
          <rect key={i} x={20+i*6} y={y} width={200-i*12} height={2.5-i*0.3} rx="1"
            fill="url(#sl)" opacity={0.7-i*0.12}/>
        ))}
        {[[175,82],[148,74],[108,92],[168,88],[80,86]].map(([cx,cy],i) => (
          <circle key={i} cx={cx} cy={cy} r={2.2-i*0.2} fill="white" opacity={0.8-i*0.08}/>
        ))}
        {/* Phantom palm silhouette */}
        <g opacity="0.22" filter="blur(3px)">
          <rect x="108" y="48" width="7" height="36" fill="#38BDF8"/>
          <ellipse cx="111" cy="46" rx="20" ry="12" fill="#38BDF8"/>
        </g>
      </svg>
      <p className="text-sky-300 text-[11px] font-ui -mt-2">¿Un oasis?</p>
    </motion.button>
  )
}

// ── Ancient chest (Stage 3) ────────────────────────────────────────────────
function AncientChest({ onChestClick }: { onChestClick: () => void }) {
  return (
    <motion.button
      className="absolute cursor-pointer"
      style={{ bottom: '26%', left: '50%', transform: 'translateX(-50%)' }}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      whileTap={{ scale: 0.9 }}
      onClick={onChestClick}
    >
      <motion.div
        animate={{ filter: [
          'drop-shadow(0 0 8px #F59E0B)',
          'drop-shadow(0 0 22px #F59E0B)',
          'drop-shadow(0 0 8px #F59E0B)',
        ]}}
        transition={{ duration: 1.8, repeat: Infinity }}
      >
        <svg width="110" height="90" viewBox="0 0 160 130">
          <defs>
            <linearGradient id="ac" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8B4513"/><stop offset="100%" stopColor="#3E1600"/>
            </linearGradient>
            <linearGradient id="al" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A05A2C"/><stop offset="100%" stopColor="#6B2E10"/>
            </linearGradient>
            <linearGradient id="ab" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7C5A2A"/>
              <stop offset="50%" stopColor="#CD7F32"/>
              <stop offset="100%" stopColor="#7C5A2A"/>
            </linearGradient>
            <linearGradient id="as" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D4B896"/><stop offset="100%" stopColor="#B08040"/>
            </linearGradient>
          </defs>
          {/* Sand mound */}
          <ellipse cx="80" cy="108" rx="68" ry="22" fill="url(#as)"/>
          {/* Body */}
          <rect x="18" y="52" width="124" height="58" rx="8" fill="url(#ac)" stroke="#1E0800" strokeWidth="1.8"/>
          <rect x="18" y="64" width="124" height="8" fill="url(#ab)" opacity="0.88"/>
          <rect x="18" y="85" width="124" height="6" fill="url(#ab)" opacity="0.68"/>
          {/* Lid */}
          <path d="M18 52 Q18 30 80 28 Q142 30 142 52 Z" fill="url(#al)" stroke="#1E0800" strokeWidth="1.8"/>
          <path d="M18 52 Q18 42 80 40 Q142 42 142 52" fill="none" stroke="url(#ab)" strokeWidth="4.5" opacity="0.84"/>
          {/* Ankh rune */}
          <g stroke="#CD7F32" strokeWidth="2" fill="none" strokeLinecap="round">
            <line x1="80" y1="60" x2="80" y2="86"/>
            <line x1="68" y1="74" x2="92" y2="74"/>
            <ellipse cx="80" cy="65" rx="8" ry="6"/>
          </g>
          {/* Corner rivets */}
          {[[20,64],[132,64],[20,84],[132,84]].map(([x,y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="8" height="8" rx="1.5" fill="url(#ab)" stroke="#5A4000" strokeWidth="0.8"/>
          ))}
        </svg>
      </motion.div>
      <p className="text-center text-yellow-300 text-[11px] font-ui animate-pulse mt-0.5">Tocá el cofre</p>
    </motion.button>
  )
}

// ── Storm clouds ───────────────────────────────────────────────────────────
function StormClouds() {
  const clouds = [
    { x: '8%',  y: '4%',  scale: 1,    delay: 0 },
    { x: '38%', y: '1%',  scale: 0.82, delay: 0.6 },
    { x: '68%', y: '3%',  scale: 0.92, delay: 0.3 },
  ]
  return (
    <>
      {clouds.map((c, i) => (
        <motion.div key={i} className="absolute pointer-events-none"
          style={{ left: c.x, top: c.y, scale: c.scale }}
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: [0, -6, 0] }}
          transition={{ opacity: { duration: 1, delay: c.delay }, y: { duration: 5 + i, repeat: Infinity, ease: 'easeInOut', delay: c.delay }}}
        >
          <svg width="260" height="140" viewBox="0 0 280 160">
            <defs>
              <linearGradient id={`cd${i}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#292524"/>
                <stop offset="100%" stopColor="#1C1917"/>
              </linearGradient>
            </defs>
            {/* Cloud puffs */}
            {[[90,82,38],[150,72,46],[210,80,36],[70,92,32],[120,80,40],[178,76,44],[228,90,30]].map(([cx,cy,r],j) => (
              <circle key={j} cx={cx} cy={cy} r={r} fill={`url(#cd${i})`} opacity={j<3?0.85:1}/>
            ))}
            <rect x="38" y="102" width="204" height="36" fill={`url(#cd${i})`}/>
            <path d="M38 102 Q140 110 242 102 L242 138 L38 138 Z" fill="#1C1917"/>
            {/* Rain */}
            {[70,96,122,148,174,200,224].map((x,j) => (
              <motion.line key={j} x1={x} y1={130} x2={x-7} y2={158}
                stroke="#93C5FD" strokeWidth="1.2" strokeLinecap="round" opacity="0.55"
                animate={{ y: [0, 8, 0], opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 0.6 + j*0.07, repeat: Infinity, delay: j*0.09 }}
              />
            ))}
          </svg>
        </motion.div>
      ))}
      {/* Lightning flash */}
      <motion.div className="absolute inset-0 pointer-events-none bg-amber-100/10 rounded"
        animate={{ opacity: [0,0,0,0.25,0,0,0,0,0.15,0] }}
        transition={{ duration: 4, repeat: Infinity, delay: 1.5 }}
      />
    </>
  )
}

// ── Sand particles ─────────────────────────────────────────────────────────
function SandParticles({ intense }: { intense: boolean }) {
  const count = intense ? 40 : 18
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div key={i}
          className="absolute rounded-full"
          style={{
            width: 1.5 + (i % 4) * 0.8,
            height: 1.5 + (i % 4) * 0.8,
            left: `${(i * 37) % 100}%`,
            top: `${30 + (i * 17) % 55}%`,
            background: intense ? 'rgba(253,230,138,0.6)' : 'rgba(253,230,138,0.35)',
          }}
          animate={{ x: [0, -(50 + (i % 50) * 2.4)], y: [(i % 10) - 5, -(i % 9)], opacity: [0, intense ? 0.8 : 0.5, 0] }}
          transition={{ duration: intense ? 1 + (i%4)*0.4 : 2 + (i%4)*0.7, repeat: Infinity, delay: (i*0.13)%3, ease: 'linear' }}
        />
      ))}
    </div>
  )
}

// ── Oasis scene (Stage 4) ──────────────────────────────────────────────────
function OasisScene() {
  return (
    <motion.div className="absolute inset-0 pointer-events-none"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4 }}>
      {/* Light rays from above */}
      {[-30,-15,0,15,30].map((rot, i) => (
        <motion.div key={i} className="absolute top-0 left-1/2 origin-top pointer-events-none"
          style={{ width: 3, height: '55%', rotate: rot, marginLeft: -1.5,
            background: `linear-gradient(180deg,rgba(253,230,138,${0.12-i*0.01}),transparent)`,
            filter: 'blur(8px)',
          }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 3 + i, repeat: Infinity, delay: i * 0.4 }}
        />
      ))}
      {/* Water pool */}
      <div className="absolute" style={{ bottom: '22%', left: '50%', transform: 'translateX(-50%)' }}>
        <svg width="340" height="140" viewBox="0 0 400 180">
          <defs>
            <radialGradient id="ow" cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#7DD3FC"/>
              <stop offset="50%" stopColor="#0EA5E9"/>
              <stop offset="100%" stopColor="#0369A1"/>
            </radialGradient>
            <radialGradient id="os" cx="36%" cy="28%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55"/>
              <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="200" cy="118" rx="178" ry="58" fill="#D97706" opacity="0.3"/>
          <ellipse cx="200" cy="108" rx="150" ry="52" fill="url(#ow)"/>
          <ellipse cx="168" cy="92" rx="80" ry="26" fill="url(#os)"/>
          {[112,78,46,22].map((rx, i) => (
            <motion.ellipse key={i} cx="200" cy="108" rx={rx} ry={rx*0.36}
              fill="none" stroke="#BAE6FD" strokeWidth={2-i*0.3} opacity={0.6-i*0.1}
              animate={{ scale: [0.7, 1.3], opacity: [0.7, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.6 }}
            />
          ))}
          <circle cx="174" cy="96" r="2.5" fill="white" opacity="0.85"/>
          <circle cx="224" cy="102" r="2" fill="white" opacity="0.7"/>
        </svg>
      </div>
      {/* Flanking palms */}
      {[-170, 170].map((offset, i) => (
        <div key={i} className="absolute" style={{ bottom: '30%', left: `calc(50% + ${offset}px)` }}>
          <svg width="60" height="130" viewBox="0 0 100 200" style={{ transform: i===1?'scaleX(-1)':'none' }}>
            <path d="M48 196 Q44 158 46 120 Q48 88 52 68 Q56 88 58 120 Q60 158 58 196 Z" fill="#5D3A1A"/>
            <path d="M52 68 Q68 50 88 35 Q76 52 64 64 Z" fill="#16A34A" stroke="#14532D" strokeWidth="0.5"/>
            <path d="M52 68 Q36 50 12 38 Q28 54 40 65 Z" fill="#16A34A" stroke="#14532D" strokeWidth="0.5"/>
            <path d="M52 68 Q50 44 48 14 Q57 38 57 68 Z" fill="#4ADE80" stroke="#16A34A" strokeWidth="0.5"/>
            <path d="M52 68 Q74 64 96 58 Q78 72 60 74 Z" fill="#16A34A"/>
            <path d="M52 68 Q30 64 4 58 Q22 72 40 74 Z" fill="#16A34A"/>
          </svg>
        </div>
      ))}
      {/* Floating gems */}
      {[
        { x:'38%', color:'#00BCD4', delay:0 },
        { x:'50%', color:'#FFD700', delay:0.5 },
        { x:'62%', color:'#A855F7', delay:1 },
        { x:'44%', color:'#00BCD4', delay:1.5 },
        { x:'56%', color:'#FFD700', delay:0.8 },
      ].map((g, i) => (
        <motion.div key={i} className="absolute" style={{ bottom:`${22+i*3}%`, left:g.x }}
          animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2.2 + i * 0.3, repeat: Infinity, delay: g.delay }}>
          <svg width="18" height="22" viewBox="0 0 100 112">
            <polygon points="50,10 66,26 76,46 70,66 50,74 30,66 24,46 34,26" fill={g.color} opacity="0.9"/>
            <polygon points="50,10 64,24 50,32 36,24" fill="white" opacity="0.5"/>
            <polygon points="30,66 50,74 70,66 50,96" fill={g.color} opacity="0.75"/>
          </svg>
        </motion.div>
      ))}
    </motion.div>
  )
}

// ── Main export ────────────────────────────────────────────────────────────
export function MockCanvas({ stage, mirageVisible, onTreasure1Click, onTreasure2Click, onMirageClick, onTreasure3Click }: Props) {
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden select-none"
      animate={{ background: SKY[stage] }}
      transition={{ duration: 1.6 }}
    >
      <Sun visible={stage >= 1 && stage !== 3} />
      <Pyramids />

      {/* Hawk */}
      {stage >= 1 && stage <= 3 && (
        <motion.div className="absolute top-[16%] text-2xl pointer-events-none"
          initial={{ x: '110vw' }}
          animate={{ x: '-10vw', y: [0,-18,10,-14,0] }}
          transition={{ duration: 20, repeat: Infinity, repeatDelay: 14, ease: 'linear' }}>
          🦅
        </motion.div>
      )}

      {/* Storm clouds */}
      <AnimatePresence>
        {stage === 3 && <StormClouds key="storm" />}
      </AnimatePresence>

      {/* Dunes */}
      <Dunes storm={stage === 3} />

      {/* Sand particles */}
      <AnimatePresence>
        {stage === 3 && <SandParticles key="storm-sand" intense={true} />}
        {(stage === 1 || stage === 2) && (
          <div key="ambient-sand" className="opacity-30"><SandParticles intense={false} /></div>
        )}
      </AnimatePresence>

      {/* Stage interactive elements */}
      <AnimatePresence mode="wait">
        {stage === 1 && (
          <motion.div key="s1" className="absolute inset-0"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <PalmTree onChestClick={onTreasure1Click} />
          </motion.div>
        )}
        {stage === 2 && (
          <motion.div key="s2" className="absolute inset-0"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <RockGem onRockClick={onTreasure2Click} />
            <AnimatePresence>
              {mirageVisible && <Mirage key="mirage" onMirageClick={onMirageClick} />}
            </AnimatePresence>
          </motion.div>
        )}
        {stage === 3 && (
          <motion.div key="s3" className="absolute inset-0"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AncientChest onChestClick={onTreasure3Click} />
          </motion.div>
        )}
        {stage === 4 && (
          <motion.div key="s4" className="absolute inset-0"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <OasisScene />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
