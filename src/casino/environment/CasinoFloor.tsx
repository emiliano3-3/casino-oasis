import { useRef } from 'react'
import { usePlane } from '@react-three/cannon'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCasinoStore } from '../../store/useCasinoStore'
import { PLAYER_POS } from '../player/playerState'

const CARPET_COLORS  = ['#4A0E1A', '#6B1424', '#8B2535', '#A32040'] as const
const WALL_COLOR     = '#2C1810'
const TRIM_COLOR     = '#B8860B'
const TILE_COLOR     = '#1C1008'
const EXT_WALL_COLOR = '#C8B89A'

const FLOOR_W = 24
const FLOOR_D = 26
const WALL_H  = 5

// ─── Auto-opening entrance door (ítem 11) ────────────────────────────────────

function EntranceDoor() {
  const leftRef  = useRef<THREE.Mesh>(null)
  const rightRef = useRef<THREE.Mesh>(null)
  const openAmount = useRef(0)

  useFrame((_, delta) => {
    const distToDoor = Math.abs(PLAYER_POS.z - (FLOOR_D / 2)) + Math.abs(PLAYER_POS.x) * 0.3
    const shouldOpen = distToDoor < 3.5 && Math.abs(PLAYER_POS.x) < 2.5

    const target = shouldOpen ? 1 : 0
    openAmount.current += (target - openAmount.current) * delta * 4

    const slideX = openAmount.current * 1.6
    if (leftRef.current)  leftRef.current.position.x  = -0.85 - slideX
    if (rightRef.current) rightRef.current.position.x =  0.85 + slideX
  })

  return (
    <group position={[0, 0, FLOOR_D / 2]}>
      {/* Electric door housing rail (item 4) — dark metal box at top */}
      <mesh position={[0, 3.58, 0]}>
        <boxGeometry args={[3.9, 0.2, 0.26]} />
        <meshStandardMaterial color="#1E1E1E" roughness={0.3} metalness={0.9} />
      </mesh>
      {/* Housing bottom detail */}
      <mesh position={[0, 3.46, 0]}>
        <boxGeometry args={[3.8, 0.04, 0.22]} />
        <meshStandardMaterial color="#333" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* Left door panel */}
      <mesh ref={leftRef} position={[-0.85, 1.6, 0]} castShadow>
        <boxGeometry args={[1.7, 3.2, 0.08]} />
        <meshStandardMaterial color="#88CCEE" roughness={0} metalness={0.1} transparent opacity={0.45} />
      </mesh>
      {/* Right door panel */}
      <mesh ref={rightRef} position={[0.85, 1.6, 0]} castShadow>
        <boxGeometry args={[1.7, 3.2, 0.08]} />
        <meshStandardMaterial color="#88CCEE" roughness={0} metalness={0.1} transparent opacity={0.45} />
      </mesh>

      {/* Door frame top bar */}
      <mesh position={[0, 3.35, 0]}>
        <boxGeometry args={[3.6, 0.18, 0.14]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.2} metalness={0.8} />
      </mesh>
      {/* Door frame left */}
      <mesh position={[-1.85, 1.6, 0]}>
        <boxGeometry args={[0.12, 3.4, 0.14]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.2} metalness={0.8} />
      </mesh>
      {/* Door frame right */}
      <mesh position={[1.85, 1.6, 0]}>
        <boxGeometry args={[0.12, 3.4, 0.14]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.2} metalness={0.8} />
      </mesh>

      {/* Side sensor pods (item 4) */}
      <mesh position={[-1.92, 2.2, 0.14]}>
        <boxGeometry args={[0.1, 0.22, 0.1]} />
        <meshStandardMaterial color="#2A2A2A" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[1.92, 2.2, 0.14]}>
        <boxGeometry args={[0.1, 0.22, 0.1]} />
        <meshStandardMaterial color="#2A2A2A" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Sensor indicator lights */}
      <mesh position={[-1.92, 2.22, 0.21]}>
        <boxGeometry args={[0.05, 0.05, 0.02]} />
        <meshStandardMaterial color="#00FF88" emissive="#00FF88" emissiveIntensity={1.2} roughness={0} />
      </mesh>
      <mesh position={[1.92, 2.22, 0.21]}>
        <boxGeometry args={[0.05, 0.05, 0.02]} />
        <meshStandardMaterial color="#00FF88" emissive="#00FF88" emissiveIntensity={1.2} roughness={0} />
      </mesh>

      {/* Motion sensor top center */}
      <mesh position={[0, 3.4, 0.1]}>
        <boxGeometry args={[0.18, 0.1, 0.08]} />
        <meshStandardMaterial color="#00FF88" emissive="#00FF88" emissiveIntensity={0.8} roughness={0} />
      </mesh>
    </group>
  )
}

// ─── All 4 walls with transparency (item 10) ─────────────────────────────────

function TransparentWalls() {
  const southWallRef = useRef<THREE.Mesh>(null)
  const eastWallRef  = useRef<THREE.Mesh>(null)
  const northWallRef = useRef<THREE.Mesh>(null)
  const westWallRef  = useRef<THREE.Mesh>(null)

  useFrame(() => {
    const fade = (ref: React.RefObject<THREE.Mesh | null>, condition: boolean) => {
      if (!ref.current) return
      const mat = ref.current.material as THREE.MeshStandardMaterial
      const target = condition ? 0.16 : 1.0
      mat.opacity += (target - mat.opacity) * 0.06
      mat.transparent = mat.opacity < 0.99
    }
    // South wall: transparent when player near entrance (z > 7.5)
    fade(southWallRef, PLAYER_POS.z > 7.5)
    // East wall: transparent when player on right side (x > 6)
    fade(eastWallRef,  PLAYER_POS.x > 6)
    // North wall: transparent when player near back (z < -7)
    fade(northWallRef, PLAYER_POS.z < -7)
    // West wall: transparent when player on left side (x < -7)
    fade(westWallRef,  PLAYER_POS.x < -7)
  })

  return (
    <>
      {/* South wall (entrance) */}
      <mesh ref={southWallRef} position={[0, WALL_H / 2, FLOOR_D / 2]} castShadow>
        <boxGeometry args={[FLOOR_W, WALL_H, 0.4]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.8} transparent />
      </mesh>
      {/* East wall */}
      <mesh ref={eastWallRef} position={[FLOOR_W / 2, WALL_H / 2, 0]} castShadow>
        <boxGeometry args={[0.4, WALL_H, FLOOR_D]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.8} transparent />
      </mesh>
      {/* North wall (back) */}
      <mesh ref={northWallRef} position={[0, WALL_H / 2, -FLOOR_D / 2]} castShadow receiveShadow>
        <boxGeometry args={[FLOOR_W, WALL_H, 0.4]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.8} transparent />
      </mesh>
      {/* West wall (left) */}
      <mesh ref={westWallRef} position={[-FLOOR_W / 2, WALL_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, WALL_H, FLOOR_D]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.8} transparent />
      </mesh>
    </>
  )
}

// ─── CasinoFloor ─────────────────────────────────────────────────────────────

export function CasinoFloor() {
  const decorLevel  = useCasinoStore((s) => s.decorLevel)
  const carpetColor = CARPET_COLORS[decorLevel]

  const [groundRef] = usePlane<THREE.Mesh>(() => ({
    type: 'Static',
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, 0, 0],
  }))

  return (
    <group>
      {/* Carpet floor */}
      <mesh ref={groundRef} receiveShadow>
        <planeGeometry args={[FLOOR_W, FLOOR_D]} />
        <meshStandardMaterial color={carpetColor} roughness={0.9} />
      </mesh>

      {/* Carpet gold border */}
      {[[-1, 0], [1, 0], [0, -1], [0, 1]].map(([sx, sz], i) => (
        <mesh key={i} position={[sx * (FLOOR_W / 2 - 0.3), 0.01, sz * (FLOOR_D / 2 - 0.3)]} receiveShadow>
          <boxGeometry args={[sx !== 0 ? 0.5 : FLOOR_W, 0.02, sz !== 0 ? 0.5 : FLOOR_W]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.3} metalness={0.7} />
        </mesh>
      ))}

      {/* All 4 walls — now with transparency support (item 10) */}
      <TransparentWalls />

      {/* Interior wall panels — north wall (item 18) */}
      {[-8, -3, 2, 7].map((x, i) => (
        <mesh key={i} position={[x, 2.5, -FLOOR_D / 2 + 0.22]}>
          <boxGeometry args={[3.5, 4.2, 0.06]} />
          <meshStandardMaterial color="#352010" roughness={0.85} />
        </mesh>
      ))}
      {/* Gold dado rail — north wall */}
      <mesh position={[0, 1.2, -FLOOR_D / 2 + 0.22]}>
        <boxGeometry args={[FLOOR_W, 0.14, 0.07]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.2} metalness={0.8} />
      </mesh>
      {/* Interior wall panels — west wall */}
      {[-9, -3, 3, 9].map((z, i) => (
        <mesh key={i} position={[-FLOOR_W / 2 + 0.22, 2.5, z]}>
          <boxGeometry args={[0.06, 4.2, 3.5]} />
          <meshStandardMaterial color="#352010" roughness={0.85} />
        </mesh>
      ))}

      {/* Wall trim moldings (decorLevel >= 1) */}
      {decorLevel >= 1 && (
        <>
          <mesh position={[0, 1.2, -FLOOR_D / 2 + 0.25]}>
            <boxGeometry args={[FLOOR_W, 0.15, 0.1]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.2} metalness={0.8} />
          </mesh>
          <mesh position={[-FLOOR_W / 2 + 0.25, 1.2, 0]}>
            <boxGeometry args={[0.1, 0.15, FLOOR_D]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.2} metalness={0.8} />
          </mesh>
          <mesh position={[FLOOR_W / 2 - 0.25, 1.2, 0]}>
            <boxGeometry args={[0.1, 0.15, FLOOR_D]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.2} metalness={0.8} />
          </mesh>
        </>
      )}

      {/* Main corridor */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[1.8, 0.03, FLOOR_D - 2]} />
        <meshStandardMaterial color={TILE_COLOR} roughness={0.4} metalness={0.2} />
      </mesh>
      {[-0.92, 0.92].map((x, i) => (
        <mesh key={i} position={[x, 0.02, 0]}>
          <boxGeometry args={[0.06, 0.02, FLOOR_D - 2]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.2} metalness={0.7} />
        </mesh>
      ))}

      {/* Zone separators (item 15) */}
      <mesh position={[-3.5, 0.015, 0]} receiveShadow>
        <boxGeometry args={[1.4, 0.025, FLOOR_D - 4]} />
        <meshStandardMaterial color={TILE_COLOR} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[3.5, 0.015, 0]} receiveShadow>
        <boxGeometry args={[1.4, 0.025, FLOOR_D - 4]} />
        <meshStandardMaterial color={TILE_COLOR} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.015, -1.5]} receiveShadow>
        <boxGeometry args={[FLOOR_W - 2, 0.025, 0.6]} />
        <meshStandardMaterial color={TILE_COLOR} roughness={0.4} metalness={0.2} />
      </mesh>

      {/* Lobby welcome mat */}
      <mesh position={[0, 0.02, 8.5]} receiveShadow>
        <boxGeometry args={[4, 0.02, 3]} />
        <meshStandardMaterial color="#8B0000" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.025, 8.5]} receiveShadow>
        <boxGeometry args={[3.7, 0.02, 2.7]} />
        <meshStandardMaterial color="#B8860B" roughness={0.3} metalness={0.5} />
      </mesh>

      {/* Entrance door (item 11) */}
      <EntranceDoor />

      {/* Exterior south wall */}
      <mesh position={[0, WALL_H / 2, FLOOR_D / 2 + 0.22]} receiveShadow>
        <boxGeometry args={[FLOOR_W, WALL_H, 0.06]} />
        <meshStandardMaterial color={EXT_WALL_COLOR} roughness={0.85} />
      </mesh>
    </group>
  )
}
