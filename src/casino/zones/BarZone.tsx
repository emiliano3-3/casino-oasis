import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCasinoStore } from '../../store/useCasinoStore'
import { PLAYER_POS } from '../player/playerState'

// ─── Bar stool ────────────────────────────────────────────────────────────────

function BarStool({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 0.08, 8]} />
        <meshStandardMaterial color="#B8860B" roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 0.66, 6]} />
        <meshStandardMaterial color="#555" roughness={0.3} metalness={0.8} />
      </mesh>
      {[0, 90, 180, 270].map((angle, i) => (
        <mesh key={i} position={[
          Math.cos((angle * Math.PI) / 180) * 0.16, 0.06,
          Math.sin((angle * Math.PI) / 180) * 0.16,
        ]}>
          <boxGeometry args={[0.04, 0.04, 0.3]} />
          <meshStandardMaterial color="#555" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

// ─── Bottle ───────────────────────────────────────────────────────────────────

function BarBottle({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.055, 0.06, 0.36, 6]} />
        <meshStandardMaterial color={color} roughness={0.1} transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.02, 0.04, 0.1, 6]} />
        <meshStandardMaterial color={color} roughness={0.1} transparent opacity={0.75} />
      </mesh>
    </group>
  )
}

// ─── Dropped trash item — clickable for cash (ítem 6) ─────────────────────────

function DroppedCup({
  position,
  visible,
  onCollect,
}: {
  position: [number, number, number]
  visible: boolean
  onCollect: () => void
}) {
  if (!visible) return null

  return (
    <group
      position={position}
      onClick={(e) => { e.stopPropagation(); onCollect() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      {/* Fallen cup */}
      <mesh rotation={[Math.PI / 2, 0, 0.4]}>
        <cylinderGeometry args={[0.055, 0.04, 0.14, 6]} />
        <meshStandardMaterial color="#E74C3C" roughness={0.7} />
      </mesh>
      {/* Liquid puddle */}
      <mesh position={[0, 0.005, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.12, 8]} />
        <meshStandardMaterial color="#8B0000" roughness={1} transparent opacity={0.55} />
      </mesh>
      {/* Pick-up indicator */}
      <mesh position={[0, 0.28, 0]}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={0.9} roughness={0} />
      </mesh>
    </group>
  )
}

// ─── Bartender NPC ────────────────────────────────────────────────────────────

function Bartender() {
  const bobRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (bobRef.current) {
      bobRef.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 0.5)) * 0.015
      bobRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.25
    }
  })

  return (
    <group ref={bobRef} position={[-9.5, 0, 2.3]}>
      <mesh position={[0, 0.64, 0]} castShadow>
        <boxGeometry args={[0.3, 0.58, 0.22]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.64, 0.115]}>
        <boxGeometry args={[0.14, 0.48, 0.02]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.07, 0]} castShadow>
        <boxGeometry args={[0.24, 0.26, 0.24]} />
        <meshStandardMaterial color="#F5CBA7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.27, -0.02]}>
        <boxGeometry args={[0.26, 0.1, 0.24]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
      </mesh>
    </group>
  )
}

// ─── BarZone ──────────────────────────────────────────────────────────────────
// Left mid area: x≈-8 to -11, z≈1.5 to 4

const TRASH_SPOTS: [number, number, number][] = [
  [-9.0, 0.04, 3.8],
  [-10.3, 0.04, 3.6],
  [-8.4,  0.04, 3.2],
]

export function BarZone() {
  const addCash        = useCasinoStore((s) => s.addCash)
  const setShowBarMenu = useCasinoStore((s) => s.setShowBarMenu)

  const [trashVisible, setTrashVisible] = useState([false, false, false])
  const timers        = useRef([8.0, 18.0, 28.0])
  const nearBarRef    = useRef(false)  // avoids calling setShowBarMenu every frame

  useFrame((_, delta) => {
    timers.current = timers.current.map((t, i) => {
      const next = t - delta
      if (next <= 0 && !trashVisible[i]) {
        setTrashVisible((prev) => {
          const c = [...prev]; c[i] = true; return c
        })
        return 22 + Math.random() * 12
      }
      return next
    })

    // Show bar menu when player is near (item 9)
    const near = PLAYER_POS.x < -5.5 && PLAYER_POS.x > -12 &&
                 PLAYER_POS.z > 0.5  && PLAYER_POS.z < 5.0
    if (near !== nearBarRef.current) {
      nearBarRef.current = near
      setShowBarMenu(near)
    }
  })

  const handleCollect = (idx: number) => {
    setTrashVisible((prev) => { const c = [...prev]; c[idx] = false; return c })
    addCash(20)  // $20 per trash item
  }

  return (
    <group>
      {/* ── Bar counter ── */}
      <mesh position={[-9.5, 1.0, 1.8]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 0.1, 0.7]} />
        <meshStandardMaterial color="#4A2E0E" roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[-9.5, 0.55, 2.16]} castShadow>
        <boxGeometry args={[3.5, 0.9, 0.12]} />
        <meshStandardMaterial color="#3B2208" roughness={0.7} />
      </mesh>
      <mesh position={[-11.28, 0.55, 1.8]} castShadow>
        <boxGeometry args={[0.12, 0.9, 0.7]} />
        <meshStandardMaterial color="#3B2208" roughness={0.7} />
      </mesh>
      <mesh position={[-7.72, 0.55, 1.8]} castShadow>
        <boxGeometry args={[0.12, 0.9, 0.7]} />
        <meshStandardMaterial color="#3B2208" roughness={0.7} />
      </mesh>

      {/* ── Bottle shelf behind bar ── */}
      <mesh position={[-9.5, 1.8, 1.3]}>
        <boxGeometry args={[3.4, 0.07, 0.35]} />
        <meshStandardMaterial color="#3B2208" roughness={0.6} />
      </mesh>
      <mesh position={[-9.5, 2.5, 1.3]}>
        <boxGeometry args={[3.4, 0.07, 0.35]} />
        <meshStandardMaterial color="#3B2208" roughness={0.6} />
      </mesh>
      {/* Back wall */}
      <mesh position={[-9.5, 1.8, 1.15]}>
        <boxGeometry args={[3.5, 3.6, 0.1]} />
        <meshStandardMaterial color="#2A1505" roughness={0.8} />
      </mesh>
      {/* Mirror */}
      <mesh position={[-9.5, 2.15, 1.2]}>
        <boxGeometry args={[3.3, 0.58, 0.05]} />
        <meshStandardMaterial color="#88CCEE" roughness={0} metalness={0.3} transparent opacity={0.4} />
      </mesh>

      {/* Bottles */}
      <BarBottle position={[-10.8, 1.85, 1.3]} color="#1A5C1A" />
      <BarBottle position={[-10.3, 1.85, 1.3]} color="#C0392B" />
      <BarBottle position={[-9.8,  1.85, 1.3]} color="#F39C12" />
      <BarBottle position={[-9.3,  1.85, 1.3]} color="#8E44AD" />
      <BarBottle position={[-8.8,  1.85, 1.3]} color="#1ABC9C" />
      <BarBottle position={[-8.3,  1.85, 1.3]} color="#E74C3C" />
      <BarBottle position={[-10.5, 2.55, 1.3]} color="#2C3E50" />
      <BarBottle position={[-9.5,  2.55, 1.3]} color="#27AE60" />
      <BarBottle position={[-8.5,  2.55, 1.3]} color="#D35400" />

      {/* Tap handles */}
      {[-10.2, -9.5, -8.8].map((x, i) => (
        <group key={i} position={[x, 1.22, 1.52]}>
          <mesh>
            <cylinderGeometry args={[0.025, 0.025, 0.28, 5]} />
            <meshStandardMaterial color="#B8860B" roughness={0.2} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.07, 0.12, 0.05]} />
            <meshStandardMaterial color="#B8860B" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* ── Bar stools ── */}
      <BarStool position={[-10.8, 0, 2.9]} />
      <BarStool position={[-9.9,  0, 2.9]} />
      <BarStool position={[-9.0,  0, 2.9]} />
      <BarStool position={[-8.1,  0, 2.9]} />

      {/* ── Light and sign ── */}
      <pointLight position={[-9.5, 3.0, 2.0]} color="#FFE0A0" intensity={1.4} distance={5} decay={2} />
      <mesh position={[-9.5, 3.8, 1.2]}>
        <boxGeometry args={[2.4, 0.4, 0.1]} />
        <meshStandardMaterial color="#B8860B" roughness={0.2} metalness={0.8} emissive="#B8860B" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[-9.5, 3.8, 1.27]}>
        <boxGeometry args={[2.2, 0.18, 0.05]} />
        <meshStandardMaterial color="#FF6A00" emissive="#FF6A00" emissiveIntensity={1.5} roughness={0} />
      </mesh>

      {/* ── Bartender ── */}
      <Bartender />

      {/* ── Dropped trash items — click to collect for $20 (ítem 6) ── */}
      {TRASH_SPOTS.map((pos, i) => (
        <DroppedCup
          key={i}
          position={pos}
          visible={trashVisible[i]}
          onCollect={() => handleCollect(i)}
        />
      ))}
    </group>
  )
}
