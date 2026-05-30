import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type * as THREE from 'three'
import { useCasinoStore } from '../../store/useCasinoStore'
import type { SlotMachineState } from '../../store/useCasinoStore'

const LEVEL_COLORS: Record<number, { body: string; screen: string; trim: string }> = {
  1: { body: '#8B4513', screen: '#1A0A2E', trim: '#B8860B' },
  2: { body: '#C0392B', screen: '#0D1B2A', trim: '#FFD700' },
  3: { body: '#1A237E', screen: '#0A0014', trim: '#E040FB' },
}

function SlotMesh({ machine, onClick }: { machine: SlotMachineState; onClick: () => void }) {
  const bodyRef = useRef<THREE.Mesh>(null)
  const { body, screen, trim } = LEVEL_COLORS[machine.level] ?? LEVEL_COLORS[1]

  useFrame(({ clock }) => {
    if (bodyRef.current) {
      bodyRef.current.position.y = 0.5 + Math.sin(clock.elapsedTime * 1.2 + machine.position[0]) * 0.02
    }
  })

  const [x, , z] = machine.position

  return (
    <group
      position={[x, 0, z]}
      onClick={(e) => { e.stopPropagation(); onClick() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      {/* Main body — screen faces +z (south) */}
      <mesh ref={bodyRef} position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[1, 1.5, 0.7]} />
        <meshStandardMaterial color={body} roughness={0.6} metalness={0.2} />
      </mesh>
      {/* Screen (faces south +z) */}
      <mesh position={[0, 0.65, 0.36]} castShadow>
        <boxGeometry args={[0.7, 0.55, 0.05]} />
        <meshStandardMaterial color={screen} roughness={0} metalness={0} emissive={screen} emissiveIntensity={0.8} />
      </mesh>
      {/* Trim top */}
      <mesh position={[0, 1.3, 0]} castShadow>
        <boxGeometry args={[1.05, 0.12, 0.72]} />
        <meshStandardMaterial color={trim} roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Lever */}
      <mesh position={[0.6, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.6, 6]} />
        <meshStandardMaterial color="#888" roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0.6, 0.82, 0]} castShadow>
        <sphereGeometry args={[0.09, 6, 6]} />
        <meshStandardMaterial color="#FF2244" roughness={0.3} metalness={0.2} />
      </mesh>
      {/* Base */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[1.1, 0.1, 0.8]} />
        <meshStandardMaterial color={trim} roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.02, 0.42]}>
        <boxGeometry args={[0.5, 0.08, 0.15]} />
        <meshStandardMaterial color="#555" roughness={0.2} metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.15, 0.36]}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshStandardMaterial color={trim} emissive={trim} emissiveIntensity={machine.level * 0.8} roughness={0} />
      </mesh>
    </group>
  )
}

function SlotsSign() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) {
      const mat = ref.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 2) * 0.3
    }
  })
  return (
    <mesh ref={ref} position={[-6, 3.2, -2.5]} castShadow>
      <boxGeometry args={[3.5, 0.6, 0.15]} />
      <meshStandardMaterial color="#FF6A00" emissive="#FF6A00" emissiveIntensity={0.7} roughness={0} />
    </mesh>
  )
}

export function SlotsZone() {
  const slotMachines    = useCasinoStore((s) => s.slotMachines)
  const setCameraTarget = useCasinoStore((s) => s.setCameraTarget)
  const setActiveGame   = useCasinoStore((s) => s.setActiveGame)
  const setActiveMachineId = useCasinoStore((s) => s.setActiveMachineId)

  const handleMachineClick = (machine: SlotMachineState) => {
    setCameraTarget(machine.position)
    setActiveGame('slots')
    setActiveMachineId(machine.id)
  }

  return (
    <group>
      <SlotsSign />
      {slotMachines.map((machine) => (
        <SlotMesh key={machine.id} machine={machine} onClick={() => handleMachineClick(machine)} />
      ))}
    </group>
  )
}
