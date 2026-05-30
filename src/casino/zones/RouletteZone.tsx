import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { useCasinoStore } from '../../store/useCasinoStore'

function RouletteTableMesh({ tableLevel, onClick }: { tableLevel: number; onClick: () => void }) {
  const wheelRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.y = clock.elapsedTime * 0.4
    }
  })

  const trimColor = tableLevel >= 2 ? '#FFD700' : '#B8860B'
  const feltColor = tableLevel >= 3 ? '#1A237E' : '#166534'

  return (
    <group
      onClick={(e) => { e.stopPropagation(); onClick() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 0.6, 1.8]} />
        <meshStandardMaterial color="#2C1208" roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.62, 0]} receiveShadow>
        <boxGeometry args={[2.9, 0.06, 1.7]} />
        <meshStandardMaterial color={feltColor} roughness={0.95} metalness={0} />
      </mesh>
      <mesh position={[0, 0.64, 0]}>
        <boxGeometry args={[3.05, 0.04, 1.85]} />
        <meshStandardMaterial color={trimColor} roughness={0.2} metalness={0.9} />
      </mesh>
      <mesh ref={wheelRef} position={[-0.8, 0.82, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.18, 18]} />
        <meshStandardMaterial color="#1C0A04" roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[-0.8, 0.92, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.05, 8]} />
        <meshStandardMaterial color={trimColor} roughness={0.1} metalness={1} />
      </mesh>
      <mesh position={[0.6, 0.66, 0]}>
        <boxGeometry args={[1.3, 0.02, 1.4]} />
        <meshStandardMaterial color="#0F4C0F" roughness={0.8} />
      </mesh>
      {[[-1.3, -1.3], [-1.3, 1.3], [1.3, -1.3], [1.3, 1.3]].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.15, z]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.6, 6]} />
          <meshStandardMaterial color="#2C1208" roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

export function RouletteZone() {
  const tables          = useCasinoStore((s) => s.tables)
  const setCameraTarget = useCasinoStore((s) => s.setCameraTarget)
  const setActiveGame   = useCasinoStore((s) => s.setActiveGame)
  const setActiveMachineId = useCasinoStore((s) => s.setActiveMachineId)

  const rouletteTable = tables.find((t) => t.type === 'roulette')
  if (!rouletteTable) return null

  const [x, , z] = rouletteTable.position

  const handleClick = () => {
    setCameraTarget(rouletteTable.position)
    setActiveGame('roulette')
    setActiveMachineId(rouletteTable.id)
  }

  return (
    <group position={[x, 0, z]}>
      <RouletteTableMesh tableLevel={rouletteTable.level} onClick={handleClick} />
    </group>
  )
}
