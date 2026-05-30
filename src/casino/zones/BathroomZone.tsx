// ─── BathroomZone (ítem 10) ───────────────────────────────────────────────────
// Located in back-right area: x≈8 to 11.5, z≈-10 to -13

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Toilet({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.15, 0.52, 10]} />
        <meshStandardMaterial color="#F0F0EC" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.62, -0.18]} castShadow>
        <boxGeometry args={[0.34, 0.3, 0.2]} />
        <meshStandardMaterial color="#F0F0EC" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.78, -0.18]}>
        <boxGeometry args={[0.36, 0.04, 0.22]} />
        <meshStandardMaterial color="#E8E8E4" roughness={0.3} />
      </mesh>
    </group>
  )
}

function Sink({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.88, 0]} castShadow>
        <boxGeometry args={[0.42, 0.14, 0.32]} />
        <meshStandardMaterial color="#F0F0EC" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 0.76, 8]} />
        <meshStandardMaterial color="#F0F0EC" roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.0, -0.1]}>
        <boxGeometry args={[0.08, 0.1, 0.12]} />
        <meshStandardMaterial color="#B8B8B8" roughness={0.2} metalness={0.9} />
      </mesh>
      {/* Mirror */}
      <mesh position={[0, 1.6, -0.06]}>
        <boxGeometry args={[0.46, 0.54, 0.03]} />
        <meshStandardMaterial color="#888" roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.6, -0.04]}>
        <boxGeometry args={[0.44, 0.52, 0.02]} />
        <meshStandardMaterial color="#CCDDEE" roughness={0} metalness={0.2} transparent opacity={0.45} />
      </mesh>
    </group>
  )
}

function TrashBin({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.1, 0.08, 0.48, 7]} />
        <meshStandardMaterial color="#888" roughness={0.5} metalness={0.5} />
      </mesh>
    </group>
  )
}

function BathroomDoor({ position, isMale }: { position: [number, number, number]; isMale: boolean }) {
  const doorRef  = useRef<THREE.Mesh>(null)
  const openRef  = useRef(false)
  const angleRef = useRef(0)

  useFrame((_, delta) => {
    const target = openRef.current ? Math.PI / 2 : 0
    angleRef.current += (target - angleRef.current) * delta * 5
    if (doorRef.current) doorRef.current.rotation.y = angleRef.current
  })

  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[1.0, 2.6, 0.12]} />
        <meshStandardMaterial color="#4A2E0E" roughness={0.7} />
      </mesh>
      <mesh
        ref={doorRef}
        position={[-0.5, 0, 0.07]}
        onClick={(e) => { e.stopPropagation(); openRef.current = !openRef.current }}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = 'auto' }}
      >
        <boxGeometry args={[1.0, 2.5, 0.07]} />
        <meshStandardMaterial color="#5D3A1A" roughness={0.6} />
      </mesh>
      {/* Gender color plate */}
      <mesh position={[0, 1.1, 0.1]}>
        <boxGeometry args={[0.34, 0.26, 0.04]} />
        <meshStandardMaterial
          color={isMale ? '#2980B9' : '#C0392B'}
          emissive={isMale ? '#1A6090' : '#8B0000'}
          emissiveIntensity={0.5}
          roughness={0}
        />
      </mesh>
    </group>
  )
}

function BathroomRoom({ offsetX, isMale }: { offsetX: number; isMale: boolean }) {
  return (
    <group position={[offsetX, 0, -1.0]}>
      {/* Back wall */}
      <mesh position={[0, 2.0, -2.0]} castShadow>
        <boxGeometry args={[3.0, 4.0, 0.18]} />
        <meshStandardMaterial color="#EEF0EC" roughness={0.8} />
      </mesh>
      {/* Side walls */}
      <mesh position={[-1.5, 2.0, -1.0]}>
        <boxGeometry args={[0.18, 4.0, 2.0]} />
        <meshStandardMaterial color="#EEF0EC" roughness={0.8} />
      </mesh>
      <mesh position={[1.5, 2.0, -1.0]}>
        <boxGeometry args={[0.18, 4.0, 2.0]} />
        <meshStandardMaterial color="#EEF0EC" roughness={0.8} />
      </mesh>
      {/* Ceiling strip light */}
      <mesh position={[0, 3.9, -1.0]}>
        <boxGeometry args={[2.6, 0.06, 1.5]} />
        <meshStandardMaterial color="#FFFFF0" emissive="#FFFFF0" emissiveIntensity={1.2} roughness={0} />
      </mesh>
      <pointLight position={[0, 3.6, -1.0]} color="#FFFFF0" intensity={1.5} distance={4} decay={2} />
      {/* Tile floor */}
      <mesh position={[0, 0.02, -1.0]}>
        <boxGeometry args={[3.0, 0.04, 2.0]} />
        <meshStandardMaterial color="#D0D0CC" roughness={0.6} />
      </mesh>
      {/* Toilets */}
      <Toilet position={[-0.6, 0, -1.6]} />
      <Toilet position={[0.6, 0, -1.6]} />
      {/* Stall divider */}
      <mesh position={[0, 1.2, -1.4]}>
        <boxGeometry args={[0.07, 2.4, 1.2]} />
        <meshStandardMaterial color="#D0D0CC" roughness={0.6} />
      </mesh>
      {/* Sinks */}
      <Sink position={[-0.5, 0, -0.2]} />
      <Sink position={[0.5, 0, -0.2]} />
      {/* Trash cans */}
      <TrashBin position={[-1.2, 0, -0.3]} />
      <TrashBin position={[1.2, 0, -0.3]} />
      {/* Door */}
      <BathroomDoor position={[0, 1.3, 0.06]} isMale={isMale} />
    </group>
  )
}

export function BathroomZone() {
  return (
    <group position={[8.5, 0, -10]}>
      {/* Partition pillars */}
      <mesh position={[-1.9, 2.0, 0.1]} castShadow>
        <boxGeometry args={[0.2, 4.0, 0.2]} />
        <meshStandardMaterial color="#2C1810" roughness={0.8} />
      </mesh>
      <mesh position={[1.9, 2.0, 0.1]} castShadow>
        <boxGeometry args={[0.2, 4.0, 0.2]} />
        <meshStandardMaterial color="#2C1810" roughness={0.8} />
      </mesh>
      {/* Header */}
      <mesh position={[0, 3.8, 0.1]}>
        <boxGeometry args={[4.0, 0.4, 0.2]} />
        <meshStandardMaterial color="#2C1810" roughness={0.8} />
      </mesh>
      {/* Bathroom sign */}
      <mesh position={[0, 4.1, 0.22]}>
        <boxGeometry args={[2.0, 0.3, 0.08]} />
        <meshStandardMaterial color="#B8860B" roughness={0.2} metalness={0.8} emissive="#B8860B" emissiveIntensity={0.3} />
      </mesh>
      {/* Male (left) */}
      <BathroomRoom offsetX={-1.6} isMale={true} />
      {/* Female (right) */}
      <BathroomRoom offsetX={1.6} isMale={false} />
    </group>
  )
}
