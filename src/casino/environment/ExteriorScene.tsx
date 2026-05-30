import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// ─── Street lamp ──────────────────────────────────────────────────────────────

function StreetLamp({ position, armDir = 'z' }: { position: [number, number, number]; armDir?: 'z' | '-z' | 'x' | '-x' }) {
  const [ax, az] = armDir === 'z' ? [0, 0.9] : armDir === '-z' ? [0, -0.9] : armDir === 'x' ? [0.9, 0] : [-0.9, 0]
  return (
    <group position={position}>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 4.4, 6]} />
        <meshStandardMaterial color="#4A4A4A" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[ax * 0.45, 4.55, az * 0.45]} rotation={[az !== 0 ? -0.3 : 0, 0, ax !== 0 ? -0.3 : 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.1, 5]} />
        <meshStandardMaterial color="#4A4A4A" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[ax * 0.9, 4.35, az * 0.9]}>
        <boxGeometry args={[0.32, 0.14, 0.24]} />
        <meshStandardMaterial color="#FFF9D0" emissive="#FFF9D0" emissiveIntensity={2.2} roughness={0} />
      </mesh>
      <pointLight position={[ax * 0.9, 4.1, az * 0.9]} color="#FFF5C0" intensity={1.4} distance={10} decay={2} />
    </group>
  )
}

// ─── Sidewalk bench ───────────────────────────────────────────────────────────

function SidewalkBench({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[1.2, 0.08, 0.45]} />
        <meshStandardMaterial color="#5D3A1A" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.72, -0.18]} castShadow>
        <boxGeometry args={[1.2, 0.42, 0.07]} />
        <meshStandardMaterial color="#5D3A1A" roughness={0.8} />
      </mesh>
      {([-0.5, 0.5] as const).map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.22, 0.14]}>
            <boxGeometry args={[0.07, 0.44, 0.07]} />
            <meshStandardMaterial color="#333" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.22, -0.14]}>
            <boxGeometry args={[0.07, 0.44, 0.07]} />
            <meshStandardMaterial color="#333" roughness={0.5} metalness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ─── Sidewalk trash can ───────────────────────────────────────────────────────

function TrashCan({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.11, 0.72, 8]} />
        <meshStandardMaterial color="#333" roughness={0.6} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.15, 0.14, 0.05, 8]} />
        <meshStandardMaterial color="#222" roughness={0.5} metalness={0.7} />
      </mesh>
    </group>
  )
}

// ─── Parked car ───────────────────────────────────────────────────────────────

function ParkingCar({ position, color, rotation = 0 }: { position: [number, number, number]; color: string; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.32, 0]} castShadow>
        <boxGeometry args={[1.9, 0.62, 0.95]} />
        <meshStandardMaterial color={color} roughness={0.25} metalness={0.45} />
      </mesh>
      <mesh position={[-0.1, 0.76, 0]} castShadow>
        <boxGeometry args={[1.05, 0.38, 0.82]} />
        <meshStandardMaterial color={color} roughness={0.25} metalness={0.45} />
      </mesh>
      <mesh position={[0.43, 0.76, 0]}>
        <boxGeometry args={[0.05, 0.32, 0.72]} />
        <meshStandardMaterial color="#88CCEE" roughness={0} transparent opacity={0.6} />
      </mesh>
      {([[-0.7, -0.1, 0.52], [0.7, -0.1, 0.52], [-0.7, -0.1, -0.52], [0.7, -0.1, -0.52]] as const).map(([wx, wy, wz], i) => (
        <mesh key={i} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 0.14, 8]} />
          <meshStandardMaterial color="#111" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0.97, 0.31, 0.3]}>
        <boxGeometry args={[0.04, 0.12, 0.15]} />
        <meshStandardMaterial color="#FFFDE0" emissive="#FFFDE0" emissiveIntensity={0.7} roughness={0} />
      </mesh>
      <mesh position={[0.97, 0.31, -0.3]}>
        <boxGeometry args={[0.04, 0.12, 0.15]} />
        <meshStandardMaterial color="#FFFDE0" emissive="#FFFDE0" emissiveIntensity={0.7} roughness={0} />
      </mesh>
      <mesh position={[-0.97, 0.31, 0.3]}>
        <boxGeometry args={[0.04, 0.12, 0.16]} />
        <meshStandardMaterial color="#FF2200" emissive="#FF2200" emissiveIntensity={0.6} roughness={0} />
      </mesh>
      <mesh position={[-0.97, 0.31, -0.3]}>
        <boxGeometry args={[0.04, 0.12, 0.16]} />
        <meshStandardMaterial color="#FF2200" emissive="#FF2200" emissiveIntensity={0.6} roughness={0} />
      </mesh>
    </group>
  )
}

// ─── Moving traffic car ───────────────────────────────────────────────────────

function TrafficCar({ startX, color, speed, direction, laneZ }: { startX: number; color: string; speed: number; direction: 1 | -1; laneZ: number }) {
  const ref  = useRef<THREE.Group>(null)
  const xRef = useRef(startX)

  useFrame((_, delta) => {
    xRef.current += speed * direction * delta
    if (direction === 1  && xRef.current >  22) xRef.current = -22
    if (direction === -1 && xRef.current < -22) xRef.current =  22
    if (ref.current) ref.current.position.x = xRef.current
  })

  const rot = direction === 1 ? 0 : Math.PI

  return (
    <group ref={ref} position={[startX, 0.12, laneZ]} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1.8, 0.58, 0.9]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[-0.1, 0.7, 0]} castShadow>
        <boxGeometry args={[1.0, 0.36, 0.78]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.4} />
      </mesh>
      {([[-0.65, -0.06, 0.48], [0.65, -0.06, 0.48], [-0.65, -0.06, -0.48], [0.65, -0.06, -0.48]] as const).map(([wx, wy, wz], i) => (
        <mesh key={i} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.12, 7]} />
          <meshStandardMaterial color="#111" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0.92, 0.3, 0.28]}>
        <boxGeometry args={[0.04, 0.1, 0.14]} />
        <meshStandardMaterial color="#FFFDE0" emissive="#FFFDE0" emissiveIntensity={1.5} roughness={0} />
      </mesh>
      <mesh position={[0.92, 0.3, -0.28]}>
        <boxGeometry args={[0.04, 0.1, 0.14]} />
        <meshStandardMaterial color="#FFFDE0" emissive="#FFFDE0" emissiveIntensity={1.5} roughness={0} />
      </mesh>
      <mesh position={[-0.92, 0.3, 0.28]}>
        <boxGeometry args={[0.04, 0.1, 0.14]} />
        <meshStandardMaterial color="#FF2200" emissive="#FF2200" emissiveIntensity={1.0} roughness={0} />
      </mesh>
      <mesh position={[-0.92, 0.3, -0.28]}>
        <boxGeometry args={[0.04, 0.1, 0.14]} />
        <meshStandardMaterial color="#FF2200" emissive="#FF2200" emissiveIntensity={1.0} roughness={0} />
      </mesh>
    </group>
  )
}

// ─── Building facade ─────────────────────────────────────────────────────────

function Building({ position, size, color, windowColor = '#FFE080' }: { position: [number,number,number]; size: [number,number,number]; color: string; windowColor?: string }) {
  const [w, h, d] = size
  const cols = Math.floor(w / 1.4)
  const rows = Math.floor(h / 1.5)
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => {
          const wx = -w / 2 + 0.9 + col * 1.4
          const wy = -h / 2 + 1.1 + row * 1.5
          const lit = Math.random() > 0.3
          return (
            <mesh key={`${row}-${col}`} position={[wx, wy, d / 2 + 0.01]}>
              <boxGeometry args={[0.55, 0.65, 0.04]} />
              <meshStandardMaterial color={lit ? windowColor : '#1A1A22'} emissive={lit ? windowColor : '#000'} emissiveIntensity={lit ? 0.8 : 0} roughness={0} />
            </mesh>
          )
        })
      )}
    </group>
  )
}

// ─── Parking lot ──────────────────────────────────────────────────────────────

function ParkingLot() {
  return (
    <group>
      <mesh position={[-17, 0.01, 16]} receiveShadow>
        <boxGeometry args={[11, 0.06, 11]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.95} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[-21 + i * 2.2, 0.05, 15.5]}>
          <boxGeometry args={[0.07, 0.01, 5.5]} />
          <meshStandardMaterial color="#BBBBBB" roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[-17, 0.05, 12.8]}>
        <boxGeometry args={[11, 0.01, 0.08]} />
        <meshStandardMaterial color="#BBBBBB" roughness={0.4} />
      </mesh>
      <mesh position={[-17, 0.05, 18.2]}>
        <boxGeometry args={[11, 0.01, 0.08]} />
        <meshStandardMaterial color="#BBBBBB" roughness={0.4} />
      </mesh>
      <mesh position={[-17, 0.02, 19.8]}>
        <boxGeometry args={[11, 0.03, 2]} />
        <meshStandardMaterial color="#252525" roughness={0.95} />
      </mesh>
      <mesh position={[-17, 0.04, 19.3]} rotation={[0, Math.PI, 0]}>
        <boxGeometry args={[0.18, 0.01, 1.6]} />
        <meshStandardMaterial color="#F0C040" roughness={0.4} />
      </mesh>
      {([-0.2, 0.2] as const).map((x, i) => (
        <mesh key={i} position={[-17 + x, 0.04, 18.6]} rotation={[0, i === 0 ? 0.5 : -0.5, 0]}>
          <boxGeometry args={[0.12, 0.01, 0.6]} />
          <meshStandardMaterial color="#F0C040" roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[-17, 0.04, 19.8]}>
        <boxGeometry args={[2.5, 0.01, 0.25]} />
        <meshStandardMaterial color="#F0C040" roughness={0.4} />
      </mesh>
      <mesh position={[-17, 0.06, 12.35]}>
        <boxGeometry args={[11, 0.1, 0.18]} />
        <meshStandardMaterial color="#888880" roughness={0.9} />
      </mesh>
      <mesh position={[-22.35, 0.06, 16]}>
        <boxGeometry args={[0.18, 0.1, 11]} />
        <meshStandardMaterial color="#888880" roughness={0.9} />
      </mesh>
      <ParkingCar position={[-19.9, 0.05, 15.5]} color="#C0392B"  rotation={Math.PI / 2} />
      <ParkingCar position={[-17.7, 0.05, 15.5]} color="#2C3E50"  rotation={Math.PI / 2} />
      <ParkingCar position={[-15.5, 0.05, 15.5]} color="#1A7A3A"  rotation={Math.PI / 2} />
      <ParkingCar position={[-13.3, 0.05, 15.5]} color="#7D3C98"  rotation={Math.PI / 2} />
      <ParkingCar position={[-19.9, 0.05, 17.5]} color="#D35400"  rotation={-Math.PI / 2} />
      <ParkingCar position={[-17.7, 0.05, 17.5]} color="#21618C"  rotation={-Math.PI / 2} />
      <StreetLamp position={[-22.5, 0, 16]} armDir="x" />
      <StreetLamp position={[-11.5, 0, 16]} armDir="-x" />
    </group>
  )
}

// ─── Sidewalk pedestrians — varied types and lanes (item 7) ──────────────────

type PedType = 'walk' | 'skate' | 'run'

interface PedCfg {
  type: PedType
  bodyColor: string
  skinColor: string
  pantsColor: string
  hairColor: string
  speed: number
  startX: number
  dir: 1 | -1
  z: number
}

const PED_CONFIGS: PedCfg[] = [
  // Lane 1 (z=14.0) walkers
  { type: 'walk',  bodyColor: '#E74C3C', skinColor: '#F5CBA7', pantsColor: '#1A1A2E', hairColor: '#3D1C02', speed: 1.2, startX: -14, dir:  1, z: 14.0 },
  { type: 'walk',  bodyColor: '#3498DB', skinColor: '#8D5524', pantsColor: '#2C3E50', hairColor: '#111',    speed: 1.0, startX:  10, dir: -1, z: 14.5 },
  // Lane 2 (z=15.0) walkers
  { type: 'walk',  bodyColor: '#9B59B6', skinColor: '#FDBCB4', pantsColor: '#2C3E50', hairColor: '#8B0000', speed: 1.4, startX:  -5, dir:  1, z: 15.0 },
  { type: 'walk',  bodyColor: '#2ECC71', skinColor: '#F5CBA7', pantsColor: '#1A1A2E', hairColor: '#8B6914', speed: 0.9, startX:   6, dir: -1, z: 15.5 },
  { type: 'walk',  bodyColor: '#FF9800', skinColor: '#8D5524', pantsColor: '#37474F', hairColor: '#2C1208', speed: 1.3, startX: -10, dir:  1, z: 16.0 },
  // Skaters (item 7) — faster, no leg swing, board
  { type: 'skate', bodyColor: '#00BCD4', skinColor: '#F5CBA7', pantsColor: '#1A1A2E', hairColor: '#222',    speed: 2.4, startX:   3, dir:  1, z: 14.8 },
  { type: 'skate', bodyColor: '#FF5722', skinColor: '#8D5524', pantsColor: '#1C1C1C', hairColor: '#4A0000', speed: 2.8, startX:  -8, dir: -1, z: 15.3 },
  // Runner (item 7) — very fast, high leg swing
  { type: 'run',   bodyColor: '#FFEB3B', skinColor: '#FDBCB4', pantsColor: '#1A237E', hairColor: '#6D3B00', speed: 3.6, startX:  12, dir: -1, z: 14.2 },
]

function SidewalkPed({ cfg, idx }: { cfg: PedCfg; idx: number }) {
  const ref         = useRef<THREE.Group>(null)
  const leftLegRef  = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)
  const xRef        = useRef(cfg.startX)

  useFrame(({ clock }, delta) => {
    xRef.current += cfg.speed * cfg.dir * delta
    if (cfg.dir ===  1 && xRef.current >  15) xRef.current = -15
    if (cfg.dir === -1 && xRef.current < -15) xRef.current =  15

    if (ref.current) {
      ref.current.position.x = xRef.current
      // Correct facing: ry = π/2 for +x direction, -π/2 for -x (item 8)
      ref.current.rotation.y = cfg.dir === 1 ? Math.PI / 2 : -Math.PI / 2
      ref.current.rotation.z = 0

      if (cfg.type === 'skate') {
        // Lean slightly in direction of travel
        ref.current.rotation.z = cfg.dir === 1 ? -0.1 : 0.1
        ref.current.position.y = 0.1 + Math.abs(Math.sin(clock.elapsedTime * 2 + idx)) * 0.015
      } else if (cfg.type === 'run') {
        ref.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 10 + idx)) * 0.1
      } else {
        ref.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 5 + idx)) * 0.05
      }
    }

    // Alternating leg animation (item 8)
    if (cfg.type !== 'skate') {
      const animSpeed = cfg.type === 'run' ? 12 : 5
      const amplitude = cfg.type === 'run' ? 0.55 : 0.35
      const t = clock.elapsedTime * animSpeed + idx
      if (leftLegRef.current)  leftLegRef.current.rotation.x  =  Math.sin(t) * amplitude
      if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(t) * amplitude
    }
  })

  return (
    <group ref={ref} position={[cfg.startX, 0, cfg.z]}>
      {/* Body */}
      <mesh position={[0, 0.64, 0]} castShadow>
        <boxGeometry args={[0.26, 0.54, 0.2]} />
        <meshStandardMaterial color={cfg.bodyColor} roughness={0.7} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.04, 0]} castShadow>
        <boxGeometry args={[0.22, 0.24, 0.22]} />
        <meshStandardMaterial color={cfg.skinColor} roughness={0.8} />
      </mesh>
      {/* Hair */}
      <mesh position={[0, 1.2, -0.02]}>
        <boxGeometry args={[0.23, 0.09, 0.21]} />
        <meshStandardMaterial color={cfg.hairColor} roughness={0.9} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.18, 0.66, 0]} rotation={[0, 0, 0.25]} castShadow>
        <boxGeometry args={[0.09, 0.4, 0.16]} />
        <meshStandardMaterial color={cfg.bodyColor} roughness={0.7} />
      </mesh>
      <mesh position={[0.18, 0.66, 0]} rotation={[0, 0, -0.25]} castShadow>
        <boxGeometry args={[0.09, 0.4, 0.16]} />
        <meshStandardMaterial color={cfg.bodyColor} roughness={0.7} />
      </mesh>
      {/* Alternating legs (item 8) */}
      <group ref={leftLegRef} position={[-0.07, 0.28, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <boxGeometry args={[0.1, 0.32, 0.16]} />
          <meshStandardMaterial color={cfg.pantsColor} roughness={0.8} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.07, 0.28, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <boxGeometry args={[0.1, 0.32, 0.16]} />
          <meshStandardMaterial color={cfg.pantsColor} roughness={0.8} />
        </mesh>
      </group>
      {/* Skateboard (item 7) */}
      {cfg.type === 'skate' && (
        <group position={[0, -0.07, 0]}>
          <mesh>
            <boxGeometry args={[0.18, 0.05, 0.7]} />
            <meshStandardMaterial color="#8B4513" roughness={0.7} />
          </mesh>
          {([[-0.06, -0.05, 0.25], [0.06, -0.05, 0.25], [-0.06, -0.05, -0.25], [0.06, -0.05, -0.25]] as const).map(([wx, wy, wz], i) => (
            <mesh key={i} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.04, 6]} />
              <meshStandardMaterial color="#111" roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}

// ─── ExteriorScene ────────────────────────────────────────────────────────────

export function ExteriorScene() {
  return (
    <group>
      {/* Large exterior ground */}
      <mesh position={[0, -0.02, 20]} receiveShadow>
        <boxGeometry args={[55, 0.06, 32]} />
        <meshStandardMaterial color="#1A1A15" roughness={1} />
      </mesh>

      {/* Casino exterior south facade */}
      <mesh position={[0, 2.5, 13.35]} receiveShadow>
        <boxGeometry args={[24, 5, 0.3]} />
        <meshStandardMaterial color="#C8B89A" roughness={0.85} />
      </mesh>
      {[0.5, 2.5, 4.5].map((y, i) => (
        <mesh key={i} position={[0, y, 13.4]}>
          <boxGeometry args={[24, 0.12, 0.05]} />
          <meshStandardMaterial color="#B0A085" roughness={0.7} />
        </mesh>
      ))}
      {[-10, -5, 0, 5, 10].map((x, i) => (
        <mesh key={i} position={[x, 2.5, 13.4]}>
          <boxGeometry args={[0.25, 5, 0.08]} />
          <meshStandardMaterial color="#B0A085" roughness={0.7} />
        </mesh>
      ))}

      {/* Sidewalk */}
      <mesh position={[0, 0.02, 15.5]} receiveShadow>
        <boxGeometry args={[30, 0.1, 6]} />
        <meshStandardMaterial color="#B8B4AC" roughness={0.92} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[0, 0.07, 13.2 + i * 1.2]}>
          <boxGeometry args={[30, 0.02, 0.04]} />
          <meshStandardMaterial color="#A8A49C" roughness={0.9} />
        </mesh>
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[-13.5 + i * 3, 0.07, 15.5]}>
          <boxGeometry args={[0.04, 0.02, 6]} />
          <meshStandardMaterial color="#A8A49C" roughness={0.9} />
        </mesh>
      ))}
      {/* Curb */}
      <mesh position={[0, 0.1, 18.6]}>
        <boxGeometry args={[30, 0.14, 0.25]} />
        <meshStandardMaterial color="#999990" roughness={0.9} />
      </mesh>

      {/* Sidewalk furniture */}
      <SidewalkBench position={[-6, 0, 14.0]} />
      <SidewalkBench position={[ 3, 0, 14.0]} />
      <SidewalkBench position={[11, 0, 14.0]} />
      <TrashCan position={[-3, 0, 14.2]} />
      <TrashCan position={[ 7, 0, 14.2]} />
      {/* Litter near benches */}
      <mesh position={[-5.5, 0.04, 14.5]} rotation={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.05, 0.04, 0.14, 6]} />
        <meshStandardMaterial color="#C0392B" roughness={0.9} />
      </mesh>
      <mesh position={[4.2, 0.03, 14.6]} rotation={[Math.PI / 2, 0, 0.5]}>
        <boxGeometry args={[0.06, 0.14, 0.06]} />
        <meshStandardMaterial color="#F39C12" roughness={0.95} />
      </mesh>

      {/* Road */}
      <mesh position={[0, 0, 22]} receiveShadow>
        <boxGeometry args={[30, 0.06, 7]} />
        <meshStandardMaterial color="#252525" roughness={0.95} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[-18 + i * 4, 0.04, 22]}>
          <boxGeometry args={[2.2, 0.01, 0.12]} />
          <meshStandardMaterial color="#F0C040" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.03, 19.1]}>
        <boxGeometry args={[30, 0.01, 0.15]} />
        <meshStandardMaterial color="#DDDDDD" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.03, 25.0]}>
        <boxGeometry args={[30, 0.01, 0.15]} />
        <meshStandardMaterial color="#DDDDDD" roughness={0.5} />
      </mesh>

      {/* Parking lot */}
      <ParkingLot />

      {/* Traffic cars */}
      <TrafficCar startX={-5}  color="#E74C3C" speed={5.5} direction={1}  laneZ={20.5} />
      <TrafficCar startX={12}  color="#3498DB" speed={4.2} direction={1}  laneZ={20.5} />
      <TrafficCar startX={8}   color="#F39C12" speed={6.0} direction={-1} laneZ={23.5} />
      <TrafficCar startX={-14} color="#1ABC9C" speed={5.0} direction={-1} laneZ={23.5} />
      <TrafficCar startX={3}   color="#8E44AD" speed={4.8} direction={-1} laneZ={23.5} />

      {/* Street lamps */}
      <StreetLamp position={[-11, 0, 14.5]} armDir="z" />
      <StreetLamp position={[ 11, 0, 14.5]} armDir="z" />
      <StreetLamp position={[-11, 0, 19.0]} armDir="z" />
      <StreetLamp position={[ 11, 0, 19.0]} armDir="z" />

      {/* Casino sign */}
      <mesh position={[0, 7.0, 13.5]} castShadow>
        <boxGeometry args={[6, 1.2, 0.22]} />
        <meshStandardMaterial color="#B8860B" roughness={0.2} metalness={0.9} emissive="#B8860B" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 7.0, 13.63]}>
        <boxGeometry args={[5.6, 0.25, 0.05]} />
        <meshStandardMaterial color="#FF6A00" emissive="#FF6A00" emissiveIntensity={2.0} roughness={0} />
      </mesh>
      <pointLight position={[0, 7.0, 13.8]} color="#FF8C00" intensity={1.5} distance={5} />

      {/* Buildings */}
      <Building position={[-10, 4.5, 30]} size={[7, 9, 1.2]}  color="#2A2A35" />
      <Building position={[ 3,  6.0, 31]} size={[9, 12, 1.2]} color="#222230" windowColor="#FFD070" />
      <Building position={[13, 3.5, 30]} size={[6, 7, 1.2]}  color="#30251A" windowColor="#80DDFF" />
      <mesh position={[-10, 9.2, 30]}>
        <boxGeometry args={[5, 0.4, 0.1]} />
        <meshStandardMaterial color="#FF2244" emissive="#FF2244" emissiveIntensity={1.5} roughness={0} />
      </mesh>
      <mesh position={[3, 12.2, 31]}>
        <boxGeometry args={[6, 0.5, 0.1]} />
        <meshStandardMaterial color="#00CCFF" emissive="#00CCFF" emissiveIntensity={1.5} roughness={0} />
      </mesh>

      <mesh position={[0, -0.03, 36]} receiveShadow>
        <boxGeometry args={[55, 0.04, 10]} />
        <meshStandardMaterial color="#161610" roughness={1} />
      </mesh>

      <pointLight position={[0, 8, 18]} color="#FFE8A0" intensity={0.8} distance={30} decay={1.5} />

      {/* Varied sidewalk pedestrians (item 7) */}
      {PED_CONFIGS.map((cfg, i) => (
        <SidewalkPed key={i} cfg={cfg} idx={i} />
      ))}
    </group>
  )
}
