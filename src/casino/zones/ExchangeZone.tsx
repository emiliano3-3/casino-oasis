import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { useCasinoStore } from '../../store/useCasinoStore'

export function ExchangeZone() {
  const toggleExchange = useCasinoStore((s) => s.toggleExchange)
  const signRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (signRef.current) {
      const mat = signRef.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 0.6 + Math.sin(clock.elapsedTime * 3) * 0.3
    }
  })

  // Position: left side of lobby, near entrance (x=-5, z=5)
  return (
    <group
      position={[-5, 0, 5]}
      onClick={(e) => { e.stopPropagation(); toggleExchange() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      {/* Counter body */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 1.2, 0.8]} />
        <meshStandardMaterial color="#2C1208" roughness={0.5} metalness={0.1} />
      </mesh>
      {/* Counter top (glass) */}
      <mesh position={[0, 1.22, 0]}>
        <boxGeometry args={[2.5, 0.08, 0.8]} />
        <meshStandardMaterial color="#88CCAA" roughness={0} metalness={0} transparent opacity={0.5} />
      </mesh>
      {/* Gold trim base */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[2.6, 0.08, 0.9]} />
        <meshStandardMaterial color="#B8860B" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Animated sign */}
      <mesh ref={signRef} position={[0, 2.1, 0]} castShadow>
        <boxGeometry args={[2, 0.5, 0.12]} />
        <meshStandardMaterial color="#FF6A00" emissive="#FF6A00" emissiveIntensity={0.6} roughness={0} />
      </mesh>
      {/* Sign poles */}
      {[-0.8, 0.8].map((x) => (
        <mesh key={x} position={[x, 1.7, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.7, 6]} />
          <meshStandardMaterial color="#B8860B" roughness={0.2} metalness={0.9} />
        </mesh>
      ))}
      {/* Coin slot */}
      <mesh position={[0, 0.85, 0.41]}>
        <boxGeometry args={[1.2, 0.12, 0.06]} />
        <meshStandardMaterial color="#0A0402" roughness={1} />
      </mesh>
      {/* Cashier behind counter */}
      <mesh position={[0, 0.72, -0.15]} castShadow>
        <boxGeometry args={[0.28, 0.52, 0.2]} />
        <meshStandardMaterial color="#8B4513" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.1, -0.15]} castShadow>
        <boxGeometry args={[0.22, 0.24, 0.22]} />
        <meshStandardMaterial color="#F5CBA7" roughness={0.8} />
      </mesh>
    </group>
  )
}
