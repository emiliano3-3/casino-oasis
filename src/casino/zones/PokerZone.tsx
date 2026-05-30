import { useCasinoStore } from '../../store/useCasinoStore'

function PokerTableMesh({ level, onClick }: { level: number; onClick: () => void }) {
  const trimColor = level >= 2 ? '#FFD700' : '#B8860B'
  const feltColor = level >= 3 ? '#7C3AED' : '#166534'

  return (
    <group
      onClick={(e) => { e.stopPropagation(); onClick() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      {/* Oval table base */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.2, 1.2, 0.6, 16]} />
        <meshStandardMaterial color="#2C1208" roughness={0.6} />
      </mesh>
      {/* Felt top */}
      <mesh position={[0, 0.62, 0]} receiveShadow>
        <cylinderGeometry args={[1.15, 1.15, 0.06, 16]} />
        <meshStandardMaterial color={feltColor} roughness={0.95} />
      </mesh>
      {/* Gold rim */}
      <mesh position={[0, 0.64, 0]}>
        <torusGeometry args={[1.17, 0.05, 6, 16]} />
        <meshStandardMaterial color={trimColor} roughness={0.2} metalness={0.9} />
      </mesh>
      {/* Chip spots around table */}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i / 5) * Math.PI * 2
        const cx = Math.cos(angle) * 0.65
        const cz = Math.sin(angle) * 0.65
        return (
          <mesh key={i} position={[cx, 0.68, cz]}>
            <cylinderGeometry args={[0.1, 0.1, 0.02, 8]} />
            <meshStandardMaterial color={['#FF2244','#1155CC','#22BB44','#FFAA00','#AA44FF'][i]} roughness={0.3} />
          </mesh>
        )
      })}
      {/* Center pot */}
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.03, 8]} />
        <meshStandardMaterial color={trimColor} roughness={0.1} metalness={1} />
      </mesh>
      {/* Table leg */}
      <mesh position={[0, -0.05, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 0.7, 8]} />
        <meshStandardMaterial color="#2C1208" roughness={0.7} />
      </mesh>
    </group>
  )
}

export function PokerZone() {
  const tables          = useCasinoStore((s) => s.tables)
  const setCameraTarget = useCasinoStore((s) => s.setCameraTarget)
  const setActiveGame   = useCasinoStore((s) => s.setActiveGame)
  const setActiveMachineId = useCasinoStore((s) => s.setActiveMachineId)

  const pokerTable = tables.find((t) => t.type === 'poker')
  if (!pokerTable) return null

  const [x, , z] = pokerTable.position

  const handleClick = () => {
    setCameraTarget(pokerTable.position)
    setActiveGame('poker')
    setActiveMachineId(pokerTable.id)
  }

  return (
    <group position={[x, 0, z]}>
      <PokerTableMesh level={pokerTable.level} onClick={handleClick} />
    </group>
  )
}
