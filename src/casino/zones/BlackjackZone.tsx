import { useCasinoStore } from '../../store/useCasinoStore'

function BlackjackTableMesh({ level, onClick }: { level: number; onClick: () => void }) {
  const trimColor = level >= 2 ? '#FFD700' : '#B8860B'
  const feltColor = level >= 3 ? '#1A237E' : '#0D47A1'

  return (
    <group
      onClick={(e) => { e.stopPropagation(); onClick() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      {/* Semicircular table base */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.6, 1.6]} />
        <meshStandardMaterial color="#2C1208" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.62, 0]} receiveShadow>
        <boxGeometry args={[3.1, 0.06, 1.5]} />
        <meshStandardMaterial color={feltColor} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.64, 0]}>
        <boxGeometry args={[3.25, 0.04, 1.65]} />
        <meshStandardMaterial color={trimColor} roughness={0.2} metalness={0.9} />
      </mesh>
      {/* Dealer area (north side) */}
      <mesh position={[0, 0.66, -0.5]}>
        <boxGeometry args={[1.4, 0.02, 0.4]} />
        <meshStandardMaterial color="#0A2A0A" roughness={0.8} />
      </mesh>
      {/* 3 player betting circles (south side) */}
      {[-0.9, 0, 0.9].map((x) => (
        <mesh key={x} position={[x, 0.66, 0.4]}>
          <cylinderGeometry args={[0.22, 0.22, 0.02, 10]} />
          <meshStandardMaterial color={trimColor} roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
      {/* Card shoe */}
      <mesh position={[-1.2, 0.75, -0.5]} castShadow>
        <boxGeometry args={[0.3, 0.22, 0.18]} />
        <meshStandardMaterial color="#1C0A04" roughness={0.5} metalness={0.2} />
      </mesh>
      {/* Chip tray */}
      <mesh position={[1.2, 0.7, -0.5]}>
        <boxGeometry args={[0.5, 0.12, 0.18]} />
        <meshStandardMaterial color="#333" roughness={0.3} metalness={0.5} />
      </mesh>
      {/* Legs */}
      {[[-1.3, -1.0], [1.3, -1.0], [0, -1.0]].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.15, z]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.6, 6]} />
          <meshStandardMaterial color="#2C1208" roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

export function BlackjackZone() {
  const tables          = useCasinoStore((s) => s.tables)
  const setCameraTarget = useCasinoStore((s) => s.setCameraTarget)
  const setActiveGame   = useCasinoStore((s) => s.setActiveGame)
  const setActiveMachineId = useCasinoStore((s) => s.setActiveMachineId)

  const bjTable = tables.find((t) => t.type === 'blackjack')
  if (!bjTable) return null

  const [x, , z] = bjTable.position

  const handleClick = () => {
    setCameraTarget(bjTable.position)
    setActiveGame('blackjack')
    setActiveMachineId(bjTable.id)
  }

  return (
    <group position={[x, 0, z]}>
      <BlackjackTableMesh level={bjTable.level} onClick={handleClick} />
    </group>
  )
}
