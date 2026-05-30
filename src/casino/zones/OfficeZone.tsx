import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { useCasinoStore } from '../../store/useCasinoStore'

// Office bounded by: x[-12, -6.5], z[-7.4, -13]
// North wall: z=-13  |  Left wall: x=-12  |  Partition: z=-7.4

function Desk() {
  return (
    <group position={[-9, 0, -11.6]}>
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.1, 1.2]} />
        <meshStandardMaterial color="#5D3A1A" roughness={0.7} metalness={0.05} />
      </mesh>
      <mesh position={[-1.0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.1, 0.8, 1.0]} />
        <meshStandardMaterial color="#4A2E0E" roughness={0.7} />
      </mesh>
      <mesh position={[1.0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.1, 0.8, 1.0]} />
        <meshStandardMaterial color="#4A2E0E" roughness={0.7} />
      </mesh>
      {/* Monitor facing south */}
      <mesh position={[0.4, 1.22, 0.2]} castShadow>
        <boxGeometry args={[0.5, 0.38, 0.08]} />
        <meshStandardMaterial color="#222" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0.4, 1.22, 0.24]}>
        <boxGeometry args={[0.44, 0.32, 0.04]} />
        <meshStandardMaterial color="#0A1A0A" roughness={0} emissive="#003300" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0.4, 0.9, 0.22]}>
        <boxGeometry args={[0.08, 0.12, 0.06]} />
        <meshStandardMaterial color="#333" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Keyboard */}
      <mesh position={[0.4, 0.88, 0.4]}>
        <boxGeometry args={[0.38, 0.02, 0.16]} />
        <meshStandardMaterial color="#2A2A2A" roughness={0.5} />
      </mesh>
      {/* Papers */}
      <mesh position={[-0.5, 0.88, 0.3]} rotation={[0, 0.15, 0]}>
        <boxGeometry args={[0.38, 0.01, 0.28]} />
        <meshStandardMaterial color="#EDE8D8" roughness={0.9} />
      </mesh>
    </group>
  )
}

function OfficeChair() {
  return (
    // Chair faces north (toward desk at z=-11.6) → rotation.y = Math.PI (item 3)
    <group position={[-9, 0, -10.2]} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, 0.52, 0]} castShadow>
        <boxGeometry args={[0.52, 0.1, 0.5]} />
        <meshStandardMaterial color="#1A1A2E" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.88, -0.22]} castShadow>
        <boxGeometry args={[0.5, 0.62, 0.1]} />
        <meshStandardMaterial color="#1A1A2E" roughness={0.8} />
      </mesh>
      <mesh position={[-0.28, 0.66, 0]}>
        <boxGeometry args={[0.06, 0.06, 0.46]} />
        <meshStandardMaterial color="#222" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0.28, 0.66, 0]}>
        <boxGeometry args={[0.06, 0.06, 0.46]} />
        <meshStandardMaterial color="#222" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.44, 6]} />
        <meshStandardMaterial color="#888" roughness={0.3} metalness={0.8} />
      </mesh>
      {[0, 72, 144, 216, 288].map((angle, i) => (
        <mesh key={i} position={[Math.cos((angle * Math.PI) / 180) * 0.22, 0.05, Math.sin((angle * Math.PI) / 180) * 0.22]}>
          <boxGeometry args={[0.06, 0.04, 0.42]} />
          <meshStandardMaterial color="#888" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

function SafeBox() {
  return (
    <group position={[-11.3, 0, -12.2]}>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 1.0, 0.6]} />
        <meshStandardMaterial color="#2A2A2A" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.5, 0.31]}>
        <boxGeometry args={[0.65, 0.95, 0.06]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0.18, 0.5, 0.35]}>
        <cylinderGeometry args={[0.06, 0.06, 0.04, 8]} />
        <meshStandardMaterial color="#B8860B" roughness={0.1} metalness={1} />
      </mesh>
      <mesh position={[-0.12, 0.55, 0.35]}>
        <cylinderGeometry args={[0.08, 0.08, 0.03, 12]} />
        <meshStandardMaterial color="#888" roughness={0.2} metalness={0.9} />
      </mesh>
    </group>
  )
}

function FilingCabinet() {
  return (
    <group position={[-11.4, 0, -9.8]}>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 1.5, 0.55]} />
        <meshStandardMaterial color="#888890" roughness={0.5} metalness={0.6} />
      </mesh>
      {[0.55, 0.05, -0.45].map((y, i) => (
        <group key={i} position={[0, y, 0]}>
          <mesh position={[0, 0, 0.28]}>
            <boxGeometry args={[0.46, 0.38, 0.04]} />
            <meshStandardMaterial color="#777780" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.31]}>
            <boxGeometry args={[0.28, 0.06, 0.04]} />
            <meshStandardMaterial color="#B8860B" roughness={0.1} metalness={1} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Potplant() {
  return (
    <group position={[-7.2, 0, -8.2]}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.13, 0.44, 8]} />
        <meshStandardMaterial color="#8B4513" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.04, 8]} />
        <meshStandardMaterial color="#3B1C08" roughness={1} />
      </mesh>
      {[0, 60, 120, 180, 240, 300].map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        return (
          <mesh key={i} position={[Math.cos(rad) * 0.18, 0.68, Math.sin(rad) * 0.18]} rotation={[0.3, rad, 0.2]}>
            <boxGeometry args={[0.06, 0.28, 0.12]} />
            <meshStandardMaterial color="#228B22" roughness={0.9} />
          </mesh>
        )
      })}
    </group>
  )
}

function Whiteboard() {
  return (
    // Raised to y=2.8 — clearly above the dado rail/wall panel (item 3)
    <group position={[-9, 2.8, -12.85]}>
      <mesh castShadow>
        <boxGeometry args={[2.6, 1.4, 0.08]} />
        <meshStandardMaterial color="#F0F0EE" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[2.72, 1.52, 0.04]} />
        <meshStandardMaterial color="#555" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* Marker lines */}
      <mesh position={[-0.5, 0.2, 0.06]}>
        <boxGeometry args={[0.8, 0.04, 0.01]} />
        <meshStandardMaterial color="#2244CC" roughness={0} />
      </mesh>
      <mesh position={[0.3, -0.1, 0.06]}>
        <boxGeometry args={[0.5, 0.04, 0.01]} />
        <meshStandardMaterial color="#CC2222" roughness={0} />
      </mesh>
      <mesh position={[-0.2, -0.3, 0.06]}>
        <boxGeometry args={[0.6, 0.04, 0.01]} />
        <meshStandardMaterial color="#222" roughness={0} />
      </mesh>
      {/* Bar chart */}
      {[0.6, 0.9, 0.5, 1.1, 0.7].map((h, i) => (
        <mesh key={i} position={[0.05 + i * 0.18, -0.55 + h * 0.25, 0.06]}>
          <boxGeometry args={[0.12, h * 0.5, 0.01]} />
          <meshStandardMaterial color="#2244CC" roughness={0} />
        </mesh>
      ))}
      {/* Marker tray */}
      <mesh position={[0, -0.8, 0.08]}>
        <boxGeometry args={[2.6, 0.08, 0.12]} />
        <meshStandardMaterial color="#555" roughness={0.4} metalness={0.5} />
      </mesh>
      {/* Name plate below whiteboard */}
      <mesh position={[0, -1.05, 0.04]}>
        <boxGeometry args={[1.4, 0.22, 0.06]} />
        <meshStandardMaterial color="#B8860B" roughness={0.2} metalness={0.8} emissive="#B8860B" emissiveIntensity={0.2} />
      </mesh>
    </group>
  )
}

function OfficeWalls() {
  return (
    <>
      <mesh position={[-9.5, 2.5, -7.4]} castShadow receiveShadow>
        <boxGeometry args={[5, 5, 0.25]} />
        <meshStandardMaterial color="#2A1810" roughness={0.85} />
      </mesh>
      {[0.8, 2.0, 3.2].map((y, i) => (
        <mesh key={i} position={[-9.5, y, -7.38]}>
          <boxGeometry args={[5, 0.08, 0.06]} />
          <meshStandardMaterial color="#3A2418" roughness={0.7} />
        </mesh>
      ))}
      {/* Door gap */}
      <mesh position={[-7.2, 1.5, -7.4]}>
        <boxGeometry args={[1.6, 3.2, 0.32]} />
        <meshStandardMaterial color="#0A0402" roughness={1} />
      </mesh>
      {/* Door frame */}
      <mesh position={[-7.2, 1.5, -7.35]}>
        <boxGeometry args={[1.7, 3.3, 0.06]} />
        <meshStandardMaterial color="#B8860B" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Office sign */}
      <mesh position={[-7.2, 3.4, -7.35]}>
        <boxGeometry args={[1.4, 0.35, 0.1]} />
        <meshStandardMaterial color="#B8860B" emissive="#B8860B" emissiveIntensity={0.4} roughness={0.2} metalness={0.8} />
      </mesh>
      <pointLight position={[-9, 3.8, -10.5]} color="#FFF5DC" intensity={1.8} distance={7} decay={2} />
    </>
  )
}

// Manager beside desk (item 3) — at left side of desk, facing into room (+x = east)
function ManagerNPC() {
  const toggleBuyCasinoModal = useCasinoStore((s) => s.toggleBuyCasinoModal)
  const casinoOwned          = useCasinoStore((s) => s.casinoOwned)
  const bobRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (bobRef.current) {
      bobRef.current.rotation.y = Math.PI / 2 + Math.sin(clock.elapsedTime * 0.35) * 0.12
      bobRef.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 0.7)) * 0.01
    }
  })

  return (
    <group
      ref={bobRef}
      // Beside desk — left side (west), facing east (+x) into the room
      position={[-10.6, 0, -11.4]}
      onClick={(e) => { e.stopPropagation(); if (!casinoOwned) toggleBuyCasinoModal() }}
      onPointerOver={() => { if (!casinoOwned) document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      <mesh position={[0, 0.64, 0]} castShadow>
        <boxGeometry args={[0.3, 0.6, 0.22]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.64, 0.115]}>
        <boxGeometry args={[0.12, 0.5, 0.02]} />
        <meshStandardMaterial color="#F0F0F0" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.6, 0.126]}>
        <boxGeometry args={[0.06, 0.42, 0.02]} />
        <meshStandardMaterial color="#B8860B" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.07, 0]} castShadow>
        <boxGeometry args={[0.24, 0.26, 0.24]} />
        <meshStandardMaterial color="#8D5524" roughness={0.8} />
      </mesh>
      <mesh position={[-0.07, 1.09, 0.13]}>
        <boxGeometry args={[0.08, 0.05, 0.02]} />
        <meshStandardMaterial color="#333" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0.07, 1.09, 0.13]}>
        <boxGeometry args={[0.08, 0.05, 0.02]} />
        <meshStandardMaterial color="#333" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.28, -0.02]}>
        <boxGeometry args={[0.25, 0.1, 0.24]} />
        <meshStandardMaterial color="#AAAAAA" roughness={0.9} />
      </mesh>
      <mesh position={[-0.22, 0.65, 0]} rotation={[0, 0, 0.2]} castShadow>
        <boxGeometry args={[0.1, 0.44, 0.18]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.6} />
      </mesh>
      <mesh position={[0.22, 0.65, 0]} rotation={[0, 0, -0.2]} castShadow>
        <boxGeometry args={[0.1, 0.44, 0.18]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.6} />
      </mesh>
      <mesh position={[-0.075, 0.18, 0]} castShadow>
        <boxGeometry args={[0.11, 0.34, 0.18]} />
        <meshStandardMaterial color="#111" roughness={0.8} />
      </mesh>
      <mesh position={[0.075, 0.18, 0]} castShadow>
        <boxGeometry args={[0.11, 0.34, 0.18]} />
        <meshStandardMaterial color="#111" roughness={0.8} />
      </mesh>

      {!casinoOwned && (
        <mesh position={[0, 1.72, 0]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={1.5} roughness={0} />
        </mesh>
      )}
    </group>
  )
}

export function OfficeZone() {
  return (
    <group>
      <OfficeWalls />
      <Whiteboard />
      <Desk />
      <OfficeChair />
      <SafeBox />
      <FilingCabinet />
      <Potplant />
      <ManagerNPC />
    </group>
  )
}
