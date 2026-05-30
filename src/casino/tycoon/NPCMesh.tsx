import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import type { NPCStaff } from '../../store/useCasinoStore'

const ROLE_COLORS: Record<NPCStaff['role'], { body: string; head: string; accent: string }> = {
  dealer:   { body: '#1C1C6E', head: '#F5CBA7', accent: '#FFD700' },
  croupier: { body: '#4A0E1A', head: '#F5CBA7', accent: '#FF2244' },
  security: { body: '#1A1A1A', head: '#8D5524', accent: '#888888' },
  bartender:{ body: '#2C1208', head: '#F5CBA7', accent: '#FF6A00' },
}

interface NPCMeshProps {
  npc: NPCStaff
}

export function NPCMesh({ npc }: NPCMeshProps) {
  const bodyRef = useRef<THREE.Group>(null)
  const { body, head, accent } = ROLE_COLORS[npc.role] ?? ROLE_COLORS.dealer

  useFrame(({ clock }) => {
    if (bodyRef.current) {
      bodyRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.5 + npc.position[0]) * 0.3
    }
  })

  return (
    <group ref={bodyRef} position={npc.position}>
      {/* Body */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[0.35, 0.7, 0.25]} />
        <meshStandardMaterial color={body} roughness={0.7} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.28, 0.3, 0.28]} />
        <meshStandardMaterial color={head} roughness={0.8} />
      </mesh>

      {/* Hat / accent */}
      <mesh position={[0, 1.36, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.08, 8]} />
        <meshStandardMaterial color={accent} roughness={0.3} metalness={0.4} />
      </mesh>

      {/* Legs */}
      {[-0.09, 0.09].map((x, i) => (
        <mesh key={i} position={[x, 0.18, 0]} castShadow>
          <boxGeometry args={[0.14, 0.36, 0.22]} />
          <meshStandardMaterial color="#111" roughness={0.8} />
        </mesh>
      ))}

      {/* Arms */}
      {[-0.25, 0.25].map((x, i) => (
        <mesh key={i} position={[x, 0.7, 0]} castShadow>
          <boxGeometry args={[0.1, 0.5, 0.18]} />
          <meshStandardMaterial color={body} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}
