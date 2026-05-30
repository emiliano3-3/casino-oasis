import { useRef, type RefObject, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

interface NPCAppearance {
  gender: 'male' | 'female'
  bodyColor: string
  skinColor: string
  hairColor: string
  hairStyle: 0 | 1 | 2
  pantsColor: string
}

const APPEARANCES: NPCAppearance[] = [
  { gender: 'male',   bodyColor: '#E74C3C', skinColor: '#F5CBA7', hairColor: '#3D1C02', hairStyle: 0, pantsColor: '#1A1A2E' },
  { gender: 'male',   bodyColor: '#3498DB', skinColor: '#8D5524', hairColor: '#111',    hairStyle: 1, pantsColor: '#2C3E50' },
  { gender: 'female', bodyColor: '#9B59B6', skinColor: '#FDBCB4', hairColor: '#8B0000', hairStyle: 0, pantsColor: '#2C3E50' },
  { gender: 'male',   bodyColor: '#2ECC71', skinColor: '#F5CBA7', hairColor: '#8B6914', hairStyle: 2, pantsColor: '#1A1A2E' },
  { gender: 'female', bodyColor: '#E91E63', skinColor: '#F5CBA7', hairColor: '#1C1C1C', hairStyle: 1, pantsColor: '#1A237E' },
  { gender: 'male',   bodyColor: '#FF9800', skinColor: '#8D5524', hairColor: '#2C1208', hairStyle: 0, pantsColor: '#37474F' },
  { gender: 'female', bodyColor: '#00BCD4', skinColor: '#FDBCB4', hairColor: '#B8860B', hairStyle: 2, pantsColor: '#1A1A2E' },
  { gender: 'male',   bodyColor: '#1ABC9C', skinColor: '#F5CBA7', hairColor: '#222',    hairStyle: 1, pantsColor: '#2C3E50' },
  { gender: 'female', bodyColor: '#FF5722', skinColor: '#8D5524', hairColor: '#4A0000', hairStyle: 0, pantsColor: '#1C1C1C' },
  { gender: 'male',   bodyColor: '#5C6BC0', skinColor: '#F5CBA7', hairColor: '#1C1C1C', hairStyle: 2, pantsColor: '#263238' },
  { gender: 'female', bodyColor: '#8BC34A', skinColor: '#FDBCB4', hairColor: '#6D3B00', hairStyle: 1, pantsColor: '#1A237E' },
  { gender: 'male',   bodyColor: '#FF6F00', skinColor: '#8D5524', hairColor: '#111',    hairStyle: 0, pantsColor: '#2C3E50' },
]

// ─── Waypoints ────────────────────────────────────────────────────────────────

const WP_STREET   = (id: number) => new THREE.Vector3((id % 5 - 2) * 2.2, 0, 21)
const WP_SIDEWALK = new THREE.Vector3(0, 0, 15.5)
const WP_ENTRANCE = new THREE.Vector3(0, 0, 11)
const WP_LOBBY    = new THREE.Vector3(0, 0, 5)

// ─── Game spots (regular + lounge + cashier) ──────────────────────────────────

interface GameSpot {
  position: THREE.Vector3
  facing: number
  type?: 'game' | 'lounge' | 'cashier'
}


const GAME_SPOTS: GameSpot[] = [
  // Regular game spots (0-13)
  { position: new THREE.Vector3(-7, 0, 0.4),   facing: Math.PI,          type: 'game' },
  { position: new THREE.Vector3(-5, 0, 0.4),   facing: Math.PI,          type: 'game' },
  { position: new THREE.Vector3(5, 0, 1.7),    facing: Math.PI,          type: 'game' },
  { position: new THREE.Vector3(2.8, 0, 0),    facing: Math.PI / 2,      type: 'game' },
  { position: new THREE.Vector3(7.2, 0, 0),    facing: -Math.PI / 2,     type: 'game' },
  { position: new THREE.Vector3(5, 0, -3.5),   facing: Math.PI,          type: 'game' },
  { position: new THREE.Vector3(6.6, 0, -5),   facing: -Math.PI / 2,     type: 'game' },
  { position: new THREE.Vector3(5, 0, -6.5),   facing: 0,                type: 'game' },
  { position: new THREE.Vector3(3.4, 0, -5),   facing: Math.PI / 2,      type: 'game' },
  { position: new THREE.Vector3(1.2, 0, -7.8), facing: Math.PI,          type: 'game' },
  { position: new THREE.Vector3(3, 0, -7.8),   facing: Math.PI,          type: 'game' },
  { position: new THREE.Vector3(4.8, 0, -7.8), facing: Math.PI,          type: 'game' },
  { position: new THREE.Vector3(-5, 0, 6.6),   facing: Math.PI,          type: 'game' },
  { position: new THREE.Vector3(-3.5, 0, 6.6), facing: Math.PI,          type: 'game' },
  // Lounge spots (14-17) — chairs facing toward table center at [2.5, _, 6]
  { position: new THREE.Vector3(1.6, 0, 6.0),  facing: Math.PI / 2,      type: 'lounge' },  // left chair, faces +x
  { position: new THREE.Vector3(3.4, 0, 6.0),  facing: -Math.PI / 2,     type: 'lounge' },  // right chair, faces -x
  { position: new THREE.Vector3(2.5, 0, 5.2),  facing: 0,                type: 'lounge' },  // front chair, faces +z
  { position: new THREE.Vector3(2.5, 0, 6.8),  facing: Math.PI,          type: 'lounge' },  // back chair, faces -z
  // Cashier spots (18-19) — near ExchangeZone (item 5)
  { position: new THREE.Vector3(-4.5, 0, 7.5), facing: Math.PI / 2,      type: 'cashier' },
  { position: new THREE.Vector3(-3.5, 0, 7.5), facing: Math.PI / 2,      type: 'cashier' },
]

// ─── Emoji pools ──────────────────────────────────────────────────────────────

const WIN_EMOJIS  = ['🎉', '😄', '💰', '🤑', '🙌', '😍']
const LOSE_EMOJIS = ['😢', '😤', '💸', '😩', '😞', '🤦']
const FOOD_EMOJIS = ['☕', '🍺', '🍷', '🍔', '🌭', '🥐', '🍩']
const CASH_EMOJIS = ['💳', '💵', '🏦', '💱']

// ─── NPC state ────────────────────────────────────────────────────────────────

interface NPCState {
  phase: number
  waypointIdx: number
  timer: number
  gameSpot: number
  inPath: THREE.Vector3[]
  outPath: THREE.Vector3[]
  emojiTimer: number
  pendingEmoji: string | null
  loungeEmojiTimer: number
}

// ─── Hair meshes ──────────────────────────────────────────────────────────────

function MaleHair({ style, color }: { style: 0 | 1 | 2; color: string }) {
  if (style === 2) return null
  if (style === 1) {
    return (
      <>
        <mesh position={[0, 1.28, 0.02]}>
          <boxGeometry args={[0.29, 0.08, 0.27]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.26, 0.16]}>
          <boxGeometry args={[0.26, 0.06, 0.08]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
        </mesh>
      </>
    )
  }
  return (
    <mesh position={[0, 1.27, -0.02]}>
      <boxGeometry args={[0.28, 0.11, 0.26]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  )
}

function FemaleHair({ style, color }: { style: 0 | 1 | 2; color: string }) {
  if (style === 0) {
    return (
      <>
        <mesh position={[0, 1.31, -0.05]}>
          <sphereGeometry args={[0.1, 6, 6]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.25, -0.04]}>
          <boxGeometry args={[0.27, 0.1, 0.24]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      </>
    )
  }
  if (style === 1) {
    return (
      <>
        <mesh position={[0, 1.26, -0.02]}>
          <boxGeometry args={[0.27, 0.11, 0.24]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.1, -0.16]} rotation={[0.5, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.03, 0.3, 5]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      </>
    )
  }
  return (
    <>
      <mesh position={[0, 1.1, -0.14]}>
        <boxGeometry args={[0.27, 0.42, 0.1]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.27, -0.02]}>
        <boxGeometry args={[0.28, 0.12, 0.24]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
    </>
  )
}

// ─── NPC body — with separate left/right leg refs (item 8) ───────────────────

interface NPCBodyProps {
  app: NPCAppearance
  leftLegRef: RefObject<THREE.Group | null>
  rightLegRef: RefObject<THREE.Group | null>
}

function NPCBody({ app, leftLegRef, rightLegRef }: NPCBodyProps) {
  const isFemale = app.gender === 'female'
  const bw = isFemale ? 0.26 : 0.30

  return (
    <>
      <mesh position={[0, 0.64, 0]} castShadow>
        <boxGeometry args={[bw, isFemale ? 0.58 : 0.56, 0.21]} />
        <meshStandardMaterial color={app.bodyColor} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.07, 0]} castShadow>
        <boxGeometry args={[0.23, 0.25, 0.23]} />
        <meshStandardMaterial color={app.skinColor} roughness={0.8} />
      </mesh>
      {app.gender === 'male'
        ? <MaleHair style={app.hairStyle} color={app.hairColor} />
        : <FemaleHair style={app.hairStyle} color={app.hairColor} />
      }
      {/* Arms */}
      <mesh position={[-(bw / 2 + 0.08), 0.66, 0]} rotation={[0, 0, 0.28]} castShadow>
        <boxGeometry args={[0.1, 0.44, 0.18]} />
        <meshStandardMaterial color={app.bodyColor} roughness={0.7} />
      </mesh>
      <mesh position={[(bw / 2 + 0.08), 0.66, 0]} rotation={[0, 0, -0.28]} castShadow>
        <boxGeometry args={[0.1, 0.44, 0.18]} />
        <meshStandardMaterial color={app.bodyColor} roughness={0.7} />
      </mesh>

      {isFemale ? (
        <>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.24, 0.3, 8]} />
            <meshStandardMaterial color={app.pantsColor} roughness={0.8} />
          </mesh>
          {/* Left leg — separate group for alternating animation (item 8) */}
          <group ref={leftLegRef} position={[-0.065, 0.16, 0]}>
            <mesh position={[0, -0.12, 0]} castShadow>
              <boxGeometry args={[0.1, 0.28, 0.16]} />
              <meshStandardMaterial color={app.skinColor} roughness={0.8} />
            </mesh>
          </group>
          {/* Right leg */}
          <group ref={rightLegRef} position={[0.065, 0.16, 0]}>
            <mesh position={[0, -0.12, 0]} castShadow>
              <boxGeometry args={[0.1, 0.28, 0.16]} />
              <meshStandardMaterial color={app.skinColor} roughness={0.8} />
            </mesh>
          </group>
        </>
      ) : (
        <>
          {/* Left leg */}
          <group ref={leftLegRef} position={[-0.075, 0.32, 0]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <boxGeometry args={[0.11, 0.34, 0.18]} />
              <meshStandardMaterial color={app.pantsColor} roughness={0.8} />
            </mesh>
          </group>
          {/* Right leg */}
          <group ref={rightLegRef} position={[0.075, 0.32, 0]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <boxGeometry args={[0.11, 0.34, 0.18]} />
              <meshStandardMaterial color={app.pantsColor} roughness={0.8} />
            </mesh>
          </group>
        </>
      )}
    </>
  )
}

// ─── CustomerNPC ──────────────────────────────────────────────────────────────

interface CustomerNPCProps {
  id: number
  startDelay?: number
}

export function CustomerNPC({ id, startDelay = 0 }: CustomerNPCProps) {
  const groupRef    = useRef<THREE.Group>(null)
  const leftLegRef  = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)

  const app      = APPEARANCES[id % APPEARANCES.length]
  const startPos = WP_STREET(id)
  const pos      = useRef(startPos.clone())
  const facing   = useRef(0)

  const [displayEmoji, setDisplayEmoji] = useState<string | null>(null)
  const emojiRef = useRef<{ timer: number }>({ timer: 0 })

  const state = useRef<NPCState>({
    phase: -1,
    waypointIdx: 0,
    timer: startDelay,
    gameSpot: id % GAME_SPOTS.length,
    inPath: [],
    outPath: [],
    emojiTimer: 0,
    pendingEmoji: null,
    loungeEmojiTimer: 0,
  })

  const initialized = useRef(false)

  function buildPaths(spotIdx: number) {
    const dest = GAME_SPOTS[spotIdx].position
    return {
      inPath:  [WP_SIDEWALK.clone(), WP_ENTRANCE.clone(), WP_LOBBY.clone(), dest.clone()],
      outPath: [WP_LOBBY.clone(), WP_ENTRANCE.clone(), WP_SIDEWALK.clone(), WP_STREET(id).clone()],
    }
  }

  function resetNPC() {
    const s = state.current
    pos.current.copy(WP_STREET(id))
    s.phase       = 0
    s.waypointIdx = 0
    s.timer       = 0
    s.gameSpot    = Math.floor(Math.random() * GAME_SPOTS.length)
    s.loungeEmojiTimer = 0
    const paths   = buildPaths(s.gameSpot)
    s.inPath      = paths.inPath
    s.outPath     = paths.outPath
  }

  useFrame(({ clock }, delta) => {
    const s = state.current

    if (!initialized.current) {
      const paths = buildPaths(s.gameSpot)
      s.inPath = paths.inPath
      s.outPath = paths.outPath
      initialized.current = true
    }

    // Emoji countdown
    if (emojiRef.current.timer > 0) {
      emojiRef.current.timer -= delta
      if (emojiRef.current.timer <= 0) setDisplayEmoji(null)
    }

    if (s.phase === -1) {
      s.timer -= delta
      if (s.timer <= 0) { s.phase = 0; s.waypointIdx = 0 }
      return
    }

    if (s.phase === 4) {
      s.timer -= delta
      if (groupRef.current) groupRef.current.visible = false
      if (s.timer <= 0) resetNPC()
      return
    }

    if (groupRef.current) groupRef.current.visible = true

    // Phase 2: idle at spot
    if (s.phase === 2) {
      s.timer -= delta
      const spot = GAME_SPOTS[s.gameSpot]
      const spotType = spot.type ?? 'game'
      const t = clock.elapsedTime

      if (groupRef.current) {
        groupRef.current.position.copy(pos.current)
        groupRef.current.rotation.y = spot.facing + Math.sin(t * 0.6 + id) * 0.08

        if (spotType === 'lounge') {
          // Sitting animation — lower position (item 2)
          groupRef.current.position.y = -0.24 + Math.sin(t * 0.4 + id) * 0.008
          // Legs simulate sitting (bent forward)
          if (leftLegRef.current)  leftLegRef.current.rotation.x  = -Math.PI / 2.5
          if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.PI / 2.5
          // Food emoji periodically (item 2)
          s.loungeEmojiTimer -= delta
          if (s.loungeEmojiTimer <= 0) {
            const fe = FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)]
            setDisplayEmoji(fe)
            emojiRef.current.timer = 3.0
            s.loungeEmojiTimer = 5 + Math.random() * 6
          }
        } else if (spotType === 'cashier') {
          // Cashier animation — slight forward lean, cash emoji (item 5)
          groupRef.current.position.y = Math.abs(Math.sin(t * 1.0 + id)) * 0.015
          if (leftLegRef.current)  leftLegRef.current.rotation.x  *= 0.9
          if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.9
          s.loungeEmojiTimer -= delta
          if (s.loungeEmojiTimer <= 0) {
            const ce = CASH_EMOJIS[Math.floor(Math.random() * CASH_EMOJIS.length)]
            setDisplayEmoji(ce)
            emojiRef.current.timer = 2.5
            s.loungeEmojiTimer = 4 + Math.random() * 4
          }
        } else {
          groupRef.current.position.y = Math.abs(Math.sin(t * 1.0 + id)) * 0.01
          if (leftLegRef.current)  leftLegRef.current.rotation.x  *= 0.9
          if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.9
        }
      }

      if (s.timer <= 0) {
        // Win/lose emoji when leaving game spot
        if (spotType === 'game') {
          const won  = Math.random() > 0.45
          const pool = won ? WIN_EMOJIS : LOSE_EMOJIS
          setDisplayEmoji(pool[Math.floor(Math.random() * pool.length)])
          emojiRef.current.timer = 4.5
        }
        s.phase = 3
        s.waypointIdx = 0
        s.loungeEmojiTimer = 0
        // Reset leg positions when leaving
        if (leftLegRef.current)  leftLegRef.current.rotation.x  = 0
        if (rightLegRef.current) rightLegRef.current.rotation.x = 0
      }
      return
    }

    // Movement phases (0 = entering, 3 = leaving)
    const currentPath = s.phase === 3 ? s.outPath : s.inPath
    const target = currentPath[s.waypointIdx]
    if (!target) return

    const dx   = target.x - pos.current.x
    const dz   = target.z - pos.current.z
    const dist = Math.sqrt(dx * dx + dz * dz)
    const speed = 1.55 + (id % 4) * 0.18

    if (dist < 0.18) {
      s.waypointIdx++
      if (s.waypointIdx >= currentPath.length) {
        if (s.phase !== 3) {
          pos.current.copy(GAME_SPOTS[s.gameSpot].position)
          s.phase = 2
          const spotType = GAME_SPOTS[s.gameSpot].type ?? 'game'
          s.timer = spotType === 'lounge' ? 8 + Math.random() * 10
                  : spotType === 'cashier' ? 4 + Math.random() * 5
                  : 5 + Math.random() * 9
          s.loungeEmojiTimer = 3
        } else {
          s.phase = 4
          s.timer = 3 + Math.random() * 5
        }
      }
    } else {
      pos.current.x += (dx / dist) * speed * delta
      pos.current.z += (dz / dist) * speed * delta
      facing.current = Math.atan2(dx, dz)
    }

    if (groupRef.current) {
      groupRef.current.position.set(pos.current.x, 0, pos.current.z)
      groupRef.current.rotation.y = facing.current
      const t = clock.elapsedTime * 6 + id
      groupRef.current.position.y = Math.abs(Math.sin(t)) * 0.055
    }

    // Alternating leg animation (item 8) — legs move in direction of travel
    const t = clock.elapsedTime * 6 + id
    if (leftLegRef.current)  leftLegRef.current.rotation.x  =  Math.sin(t) * 0.38
    if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(t) * 0.38
  })

  return (
    <group ref={groupRef} position={[startPos.x, 0, startPos.z]} visible={false}>
      <NPCBody app={app} leftLegRef={leftLegRef} rightLegRef={rightLegRef} />

      {displayEmoji && (
        <Html position={[0, 1.8, 0]} center distanceFactor={6} zIndexRange={[10, 0]}>
          <div style={{
            fontSize: '22px',
            userSelect: 'none',
            pointerEvents: 'none',
            filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.8))',
            animation: 'npcEmoji 4.5s ease-out forwards',
          }}>
            {displayEmoji}
          </div>
        </Html>
      )}
    </group>
  )
}
