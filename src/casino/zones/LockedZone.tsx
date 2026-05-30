import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'

interface LockedZoneProps {
  position: [number, number, number]
  label?: string
}

export function LockedZone({ position }: LockedZoneProps) {
  const lockRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (lockRef.current) {
      lockRef.current.position.y = position[1] + 1.5 + Math.sin(clock.elapsedTime * 1.5) * 0.08
    }
  })

  return (
    <group position={position}>
      {/* Darkened floor area */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[4, 0.02, 3]} />
        <meshStandardMaterial color="#0A0402" roughness={1} opacity={0.7} transparent />
      </mesh>

      {/* Dashed border */}
      {[[-1.9, 0, 0], [1.9, 0, 0], [0, 0, -1.4], [0, 0, 1.4]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y + 0.03, z]}>
          <boxGeometry args={[i < 2 ? 0.1 : 3.8, 0.04, i < 2 ? 2.8 : 0.1]} />
          <meshStandardMaterial color="#444" roughness={0.5} opacity={0.6} transparent />
        </mesh>
      ))}

      {/* Lock body */}
      <mesh ref={lockRef} position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[0.5, 0.42, 0.18]} />
        <meshStandardMaterial color="#B8860B" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Lock shackle */}
      <mesh position={[0, 1.77, 0]}>
        <torusGeometry args={[0.16, 0.05, 6, 12, Math.PI]} />
        <meshStandardMaterial color="#888" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Lock keyhole */}
      <mesh position={[0, 1.48, 0.1]}>
        <cylinderGeometry args={[0.05, 0.05, 0.05, 8]} />
        <meshStandardMaterial color="#1C0A04" roughness={1} />
      </mesh>
    </group>
  )
}
